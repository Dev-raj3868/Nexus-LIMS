import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import PatientsCreate from "./pages/patients/PatientsCreate";
import PatientsExisting from "./pages/patients/PatientsExisting";
import TestsCreate from "./pages/tests/TestsCreate";
import TestsGet from "./pages/tests/TestsGet";
import DiagnosticsCreate from "./pages/costing/DiagnosticsCreate";
import DiagnosticsGet from "./pages/costing/DiagnosticsGet";
import Analytics from "./pages/Analytics";
import Inventory from "./pages/Inventory";
import DashboardLayout from "./components/layout/DashboardLayout";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="patients" element={<Patients />} />
              <Route path="patients/create" element={<PatientsCreate />} />
              <Route path="patients/existing" element={<PatientsExisting />} />
              <Route path="tests" element={<Navigate to="/dashboard/tests/create" replace />} />
              <Route path="tests/create" element={<TestsCreate />} />
              <Route path="tests/get" element={<TestsGet />} />
              <Route path="diagnostics" element={<Navigate to="/dashboard/diagnostics/create" replace />} />
              <Route path="diagnostics/create" element={<DiagnosticsCreate />} />
              <Route path="diagnostics/get" element={<DiagnosticsGet />} />
              <Route path="reports" element={<Dashboard />} />
              <Route path="billing" element={<Dashboard />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="templates" element={<Dashboard />} />
              <Route path="settings" element={<Dashboard />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;