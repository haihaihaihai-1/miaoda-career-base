import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";
import NetworkStatusBanner from "@/components/NetworkStatusBanner";
import { brand } from "@/config";

// 懒加载品牌页面
const Index = lazy(() => import("./pages/Index"));
const HireflowIndex = lazy(() => import("./pages/hireflow/Index"));
const TeachingIndex = lazy(() => import("./pages/teaching/Index"));
const CampusIndex = lazy(() => import("./pages/campus/Index"));
const LaiLuIndex = lazy(() => import("./pages/lai-lu/Index"));

// 懒加载 AI 顾问
const BrandAdvisor = lazy(() => import("@/components/ai/BrandAdvisor"));

/** 加载占位符 */
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

/** 按 brand 选择根路由组件 */
function RootRoute() {
  switch (brand.id) {
    case "hireflow":
      return <HireflowIndex />;
    case "teaching":
      return <TeachingIndex />;
    case "campus":
      return <CampusIndex />;
    case "lai-lu":
      return <LaiLuIndex />;
    default:
      return <Index />;
  }
}

/** GitHub Pages 部署时 base !== "/" 须设置 basename */
const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AppProvider>
        <Toaster />
        <Sonner />
        <NetworkStatusBanner className="fixed top-0 left-0 right-0 z-50" />
        <BrowserRouter basename={routerBasename}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<RootRoute />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <BrandAdvisor />
          </Suspense>
        </BrowserRouter>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
