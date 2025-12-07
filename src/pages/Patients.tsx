import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import CreateNewProfile from "@/components/patients/CreateNewProfile";
import ExistingPatientSearch from "@/components/patients/ExistingPatientSearch";

type PageView = "create" | "existing";

const Patients = () => {
  const [currentView, setCurrentView] = useState<PageView>("create");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="p-6">
      {/* Header with Dropdown */}
      <div className="flex items-center justify-end mb-6">
        <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
          <DropdownMenuTrigger className="flex items-center gap-1 text-primary font-medium hover:text-primary/80 transition-colors outline-none">
            <span className="border-b-2 border-primary">Clinic Patient List</span>
            {isDropdownOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-card border border-border shadow-lg">
            <DropdownMenuItem 
              onClick={() => setCurrentView("create")}
              className={`cursor-pointer ${currentView === "create" ? "text-primary font-medium" : ""}`}
            >
              Create New Profile
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => setCurrentView("existing")}
              className={`cursor-pointer ${currentView === "existing" ? "text-primary font-medium" : ""}`}
            >
              Existing Patient Profile
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Content based on selected view */}
      {currentView === "create" && <CreateNewProfile />}
      {currentView === "existing" && <ExistingPatientSearch />}
    </div>
  );
};

export default Patients;
