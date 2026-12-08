import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Download, Upload, FileJson, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/** 导出数据结构 */
interface ExportData {
  version: string;
  exportDate: string;
  careerState: Record<string, unknown>;
  checkInRecords: Record<string, unknown>;
  milestoneNotes: Record<string, unknown>;
  progressData: Record<string, unknown>;
}

/** 收集所有本地存储数据 */
function collectExportData(): ExportData {
  const getItem = (key: string) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  return {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    careerState: getItem('career_navigator_state'),
    checkInRecords: getItem('career_checkin_records'),
    milestoneNotes: getItem('career_milestone_notes'),
    progressData: getItem('career_path_progress'),
  };
}

/** 导出数据为 JSON 文件 */
export function exportData(): void {
  try {
    const data = collectExportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().split('T')[0];

    link.href = url;
    link.download = `career-data-${timestamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('数据导出成功！');
  } catch {
    toast.error('导出失败，请重试');
  }
}

/** 导入数据 */
export function importData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString) as ExportData;

    // 验证数据结构
    if (!data.version || !data.exportDate) {
      toast.error('无效的数据格式');
      return false;
    }

    // 导入各模块数据
    if (data.careerState) {
      localStorage.setItem('career_navigator_state', JSON.stringify(data.careerState));
    }
    if (data.checkInRecords) {
      localStorage.setItem('career_checkin_records', JSON.stringify(data.checkInRecords));
    }
    if (data.milestoneNotes) {
      localStorage.setItem('career_milestone_notes', JSON.stringify(data.milestoneNotes));
    }
    if (data.progressData) {
      localStorage.setItem('career_path_progress', JSON.stringify(data.progressData));
    }

    toast.success('数据导入成功！页面将刷新...');
    return true;
  } catch {
    toast.error('导入失败，请检查文件格式');
    return false;
  }
}

// ---- UI 组件 ----

export function DataExportButton({ className }: { className?: string }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={exportData}
      className={cn('gap-2', className)}
    >
      <Download className="w-4 h-4" />
      导出数据
    </Button>
  );
}

export function DataImportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.name.endsWith('.json')) {
      toast.error('请上传 JSON 文件');
      return;
    }

    setImporting(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = importData(content);
      setImporting(false);
      if (success) {
        onOpenChange(false);
        // 延迟刷新页面
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    };
    reader.onerror = () => {
      toast.error('读取文件失败');
      setImporting(false);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary" />
            导入数据
          </DialogTitle>
          <DialogDescription>
            上传之前导出的 JSON 文件，恢复你的学习数据
          </DialogDescription>
        </DialogHeader>

        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
            dragOver
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50 hover:bg-muted/50'
          )}
        >
          <FileJson className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground mb-1">
            {importing ? '正在导入...' : '点击或拖拽文件到此处'}
          </p>
          <p className="text-xs text-muted-foreground">支持 .json 格式</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            className="hidden"
          />
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>导入数据将覆盖当前数据，请确保已备份重要信息</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** 数据管理组件（导出+导入） */
export default function DataManager() {
  const [importOpen, setImportOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <DataExportButton />
      <Button
        variant="outline"
        size="sm"
        onClick={() => setImportOpen(true)}
        className="gap-2"
      >
        <Upload className="w-4 h-4" />
        导入数据
      </Button>
      <DataImportDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
}
