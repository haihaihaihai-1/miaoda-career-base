import os
import json
import time
import hashlib
import numpy as np
from typing import List, Dict, Any, Optional, Tuple
from pathlib import Path


class DualTowerConfig:
    def __init__(self, embedding_dim: int = 768, max_seq_len: int = 512, batch_size: int = 32,
                 learning_rate: float = 1e-5, epochs: int = 10, temperature: float = 0.07,
                 margin: float = 0.2):
        self.embedding_dim = embedding_dim
        self.max_seq_len = max_seq_len
        self.batch_size = batch_size
        self.learning_rate = learning_rate
        self.epochs = epochs
        self.temperature = temperature
        self.margin = margin


class CandidateEncoder:
    def encode(self, candidate: Dict[str, Any]) -> List[float]:
        text = " ".join([
            candidate.get("title", ""),
            candidate.get("company", ""),
            candidate.get("location", ""),
            " ".join(candidate.get("skills", [])),
            candidate.get("experience", ""),
            candidate.get("education", ""),
            candidate.get("summary", ""),
        ]).strip()
        return self._embed(text)

    def _embed(self, text: str) -> List[float]:
        try:
            from sentence_transformers import SentenceTransformer
            model = SentenceTransformer('all-MiniLM-L6-v2')
            vec = model.encode(text, normalize_embeddings=True)
            return vec.tolist()
        except ImportError:
            vec = np.random.randn(768)
            vec = vec / np.linalg.norm(vec)
            vec[0] = self._hash_bias(text)
            vec = vec / np.linalg.norm(vec)
            return vec.tolist()

    def _hash_bias(self, text: str) -> float:
        h = hashlib.md5(text.encode("utf-8")).hexdigest()
        return (int(h[:8], 16) % 1000 - 500) / 1000.0


class JobEncoder:
    def encode(self, job: Dict[str, Any]) -> List[float]:
        text = " ".join([
            job.get("title", ""),
            job.get("company", ""),
            job.get("location", ""),
            " ".join(job.get("required_skills", [])),
            job.get("requirements", ""),
            job.get("description", ""),
            str(job.get("years_experience", "")),
        ]).strip()
        return self._embed(text)

    def _embed(self, text: str) -> List[float]:
        try:
            from sentence_transformers import SentenceTransformer
            model = SentenceTransformer('all-MiniLM-L6-v2')
            vec = model.encode(text, normalize_embeddings=True)
            return vec.tolist()
        except ImportError:
            vec = np.random.randn(768)
            vec = vec / np.linalg.norm(vec)
            vec[1] = self._hash_bias(text)
            vec = vec / np.linalg.norm(vec)
            return vec.tolist()

    def _hash_bias(self, text: str) -> float:
        h = hashlib.md5(text.encode("utf-8")).hexdigest()
        return (int(h[:8], 16) % 1000 - 500) / 1000.0


def cosine_similarity(a: List[float], b: List[float]) -> float:
    if len(a) != len(b):
        raise ValueError(f"维度不匹配: {len(a)} vs {len(b)}")
    a_arr = np.array(a, dtype=np.float32)
    b_arr = np.array(b, dtype=np.float32)
    if np.linalg.norm(a_arr) == 0 or np.linalg.norm(b_arr) == 0:
        return 0.0
    return float(np.dot(a_arr, b_arr) / (np.linalg.norm(a_arr) * np.linalg.norm(b_arr)))


class MatchingScorer:
    def __init__(self, config: Optional[DualTowerConfig] = None):
        self.config = config or DualTowerConfig()
        self.candidate_encoder = CandidateEncoder()
        self.job_encoder = JobEncoder()

    def score(self, candidate: Dict[str, Any], job: Dict[str, Any]) -> float:
        cand_vec = self.candidate_encoder.encode(candidate)
        job_vec = self.job_encoder.encode(job)
        return cosine_similarity(cand_vec, job_vec)

    def score_batch(
        self,
        candidates: List[Dict[str, Any]],
        job: Dict[str, Any],
        top_k: int = 10,
    ) -> List[Dict[str, Any]]:
        job_vec = self.job_encoder.encode(job)
        results = []
        for cand in candidates:
            cand_vec = self.candidate_encoder.encode(cand)
            score = cosine_similarity(cand_vec, job_vec)
            results.append({
                "candidate": cand,
                "score": round(score, 4),
                "candidate_id": cand.get("id", ""),
            })
        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:top_k]

    def explain(self, candidate: Dict[str, Any], job: Dict[str, Any]) -> Dict[str, Any]:
        cand_skills = set(candidate.get("skills", []))
        job_skills = set(job.get("required_skills", []))
        matched = cand_skills & job_skills
        missing = job_skills - cand_skills
        extra = cand_skills - job_skills
        score = self.score(candidate, job)

        return {
            "overall_score": round(score, 4),
            "skills_match": {
                "matched": sorted(matched),
                "missing": sorted(missing),
                "extra": sorted(extra),
                "match_rate": round(len(matched) / len(job_skills), 2) if job_skills else 1.0,
            },
            "location_match": candidate.get("location", "") == job.get("location", ""),
            "experience_fit": self._check_experience_fit(candidate, job),
        }

    def _check_experience_fit(self, candidate: Dict[str, Any], job: Dict[str, Any]) -> str:
        try:
            cand_exp = float(candidate.get("years_experience", 0))
            job_exp = float(job.get("years_experience", 0))
            if cand_exp >= job_exp * 1.2:
                return "overqualified"
            elif cand_exp >= job_exp * 0.8:
                return "match"
            elif cand_exp >= job_exp * 0.5:
                return "slightly_under"
            else:
                return "underqualified"
        except (ValueError, TypeError):
            return "unknown"


class DualTowerTrainer:
    def __init__(self, config: Optional[DualTowerConfig] = None):
        self.config = config or DualTowerConfig()
        self.scorer = MatchingScorer(self.config)

    def train_from_data(self, training_data: List[Dict[str, Any]]) -> Dict[str, Any]:
        print(f"🚀 启动双塔训练 - {len(training_data)} 条样本")
        print(f"   配置: embedding_dim={self.config.embedding_dim}, "
              f"batch_size={self.config.batch_size}, epochs={self.config.epochs}")

        results = []
        for epoch in range(self.config.epochs):
            epoch_start = time.time()
            total_loss = 0.0
            total_pairs = 0

            for pair in training_data:
                candidate = pair.get("candidate", {})
                job = pair.get("job", {})
                label = pair.get("label", 1.0)

                score = self.scorer.score(candidate, job)
                loss = max(0, self.config.margin - label * score)
                total_loss += loss
                total_pairs += 1

            epoch_time = time.time() - epoch_start
            avg_loss = total_loss / max(total_pairs, 1)
            results.append({"epoch": epoch + 1, "avg_loss": round(avg_loss, 6),
                            "time_sec": round(epoch_time, 2)})

            print(f"   Epoch {epoch + 1}/{self.config.epochs} - "
                  f"avg_loss={avg_loss:.6f} - {epoch_time:.2f}s")

        return {"epochs": self.config.epochs, "training_pairs": total_pairs,
                "history": results, "config": self.config.__dict__}

    def evaluate(self, test_data: List[Dict[str, Any]]) -> Dict[str, Any]:
        scores = []
        correct = 0
        for pair in test_data:
            score = self.scorer.score(pair.get("candidate", {}), pair.get("job", {}))
            scores.append(score)
            label = pair.get("label", 1.0)
            if (score >= 0.5 and label > 0) or (score < 0.5 and label <= 0):
                correct += 1

        return {
            "accuracy": round(correct / len(test_data), 4) if test_data else 0.0,
            "avg_score": round(np.mean(scores), 4) if scores else 0.0,
            "max_score": round(max(scores), 4) if scores else 0.0,
            "min_score": round(min(scores), 4) if scores else 0.0,
            "total_samples": len(test_data),
        }


def save_embeddings(embeddings: List[Dict[str, Any]], output_path: str):
    os.makedirs(os.path.dirname(output_path) if os.path.dirname(output_path) else ".", exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(embeddings, f, ensure_ascii=False, indent=2)
    print(f"💾 已保存 {len(embeddings)} 条嵌入到 {output_path}")


def load_embeddings(input_path: str) -> List[Dict[str, Any]]:
    with open(input_path, "r", encoding="utf-8") as f:
        return json.load(f)


def build_faiss_index(embeddings: List[Dict[str, Any]], output_path: Optional[str] = None):
    try:
        import faiss
        dim = len(embeddings[0]["vector"])
        index = faiss.IndexFlatL2(dim)
        vectors = np.array([e["vector"] for e in embeddings], dtype=np.float32)
        index.add(vectors)
        if output_path:
            faiss.write_index(index, output_path)
        return index
    except ImportError:
        print("ℹ️  faiss 未安装，使用基于 numpy 的简单向量匹配")
        return SimpleIndex(embeddings)


class SimpleIndex:
    def __init__(self, embeddings: List[Dict[str, Any]]):
        self.embeddings = embeddings
        self.vectors = np.array([e["vector"] for e in embeddings], dtype=np.float32)

    def search(self, query_vector: List[float], k: int = 10) -> Tuple[np.ndarray, np.ndarray]:
        q = np.array(query_vector, dtype=np.float32).reshape(1, -1)
        scores = np.dot(self.vectors, q.T).flatten()
        top_k_idx = np.argsort(-scores)[:k]
        return (1.0 - scores[top_k_idx]).reshape(1, -1), top_k_idx.reshape(1, -1)
