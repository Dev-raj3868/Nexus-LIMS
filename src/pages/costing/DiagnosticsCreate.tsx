import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IndianRupee, Plus, Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface DoctorCut {
  id: string;
  doctor: string;
  cut: string;
}

interface DiagnosticsEntry {
  id: string;
  testName: string;
  testGroup: string;
  subGroup: string;
  price: string;
  description: string;
  inMemDisc: string;
  inSenDisc: string;
  otherMemDisc: string;
  otherLabDisc: string;
  remark: string;
  defaultCut: string;
}

const DiagnosticsCreate = () => {
  const [formData, setFormData] = useState({
    testName: "",
    testGroup: "",
    subGroup: "",
    price: "",
    description: "",
    inMemDisc: "",
    inSenDisc: "",
    otherMemDisc: "",
    otherLabDisc: "",
    remark: "",
    defaultCut: "",
  });

  const [doctorCuts, setDoctorCuts] = useState<DoctorCut[]>([
    { id: "1", doctor: "", cut: "" },
  ]);

  const [diagnosticsEntries, setDiagnosticsEntries] = useState<DiagnosticsEntry[]>([]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addDoctorCut = () => {
    setDoctorCuts((prev) => [
      ...prev,
      { id: Date.now().toString(), doctor: "", cut: "" },
    ]);
  };

  const removeDoctorCut = (id: string) => {
    setDoctorCuts((prev) => prev.filter((dc) => dc.id !== id));
  };

  const updateDoctorCut = (id: string, field: string, value: string) => {
    setDoctorCuts((prev) =>
      prev.map((dc) => (dc.id === id ? { ...dc, [field]: value } : dc))
    );
  };

  const addDiagnosticsEntry = () => {
    if (!formData.testName || !formData.testGroup || !formData.subGroup || !formData.price) {
      toast.error("Please fill all required fields (Test Name, Group, Sub Group, Price)");
      return;
    }
    const entry: DiagnosticsEntry = {
      id: crypto.randomUUID(),
      ...formData,
    };
    setDiagnosticsEntries([...diagnosticsEntries, entry]);
    setFormData({
      testName: "",
      testGroup: "",
      subGroup: "",
      price: "",
      description: "",
      inMemDisc: "",
      inSenDisc: "",
      otherMemDisc: "",
      otherLabDisc: "",
      remark: "",
      defaultCut: "",
    });
    toast.success("Diagnostics costing added");
  };

  const removeDiagnosticsEntry = (id: string) => {
    setDiagnosticsEntries(diagnosticsEntries.filter((e) => e.id !== id));
  };

  const handleSave = () => {
    console.log("Form Data:", formData);
    console.log("Doctor Cuts:", doctorCuts);
    console.log("Diagnostics Entries:", diagnosticsEntries);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Header */}
      <div className="flex items-center gap-2 text-sm">
        <IndianRupee className="w-4 h-4 text-primary" />
        <span className="text-primary font-medium">Costing</span>
        <span className="text-muted-foreground">&gt;</span>
        <span className="text-muted-foreground">Diagnostics</span>
        <span className="text-muted-foreground">&gt;</span>
        <span className="font-semibold text-foreground">Create</span>
      </div>

      {/* Main Form Card */}
      <Card className="border border-border/50 shadow-soft">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Diagnostics Costing Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Diagnostics Costing Details */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <h3 className="font-semibold text-foreground">Diagnostics Costing Details</h3>
              <Button
                variant="link"
                className="text-primary hover:text-primary/80 p-0 h-auto"
                onClick={addDiagnosticsEntry}
              >
                Add
              </Button>
            </div>

            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div className="space-y-2">
                <Label>
                  Test Name<span className="text-destructive">*</span>
                </Label>
                <Input
                  placeholder="Enter Test Name"
                  value={formData.testName}
                  onChange={(e) => handleInputChange("testName", e.target.value)}
                  className="border-primary/50 focus:border-primary"
                />
              </div>
              <div className="space-y-2">
                <Label>
                  Test Group<span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.testGroup}
                  onValueChange={(value) => handleInputChange("testGroup", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Test Group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hematology">Hematology</SelectItem>
                    <SelectItem value="biochemistry">Biochemistry</SelectItem>
                    <SelectItem value="microbiology">Microbiology</SelectItem>
                    <SelectItem value="immunology">Immunology</SelectItem>
                    <SelectItem value="pathology">Pathology</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>
                  Sub Group<span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.subGroup}
                  onValueChange={(value) => handleInputChange("subGroup", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Sub Group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cbc">CBC</SelectItem>
                    <SelectItem value="lft">LFT</SelectItem>
                    <SelectItem value="kft">KFT</SelectItem>
                    <SelectItem value="lipid">Lipid Profile</SelectItem>
                    <SelectItem value="thyroid">Thyroid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>
                  Price<span className="text-destructive">*</span>
                </Label>
                <Input
                  placeholder="Enter Price"
                  value={formData.price}
                  onChange={(e) => handleInputChange("price", e.target.value)}
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  placeholder="Enter Description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>In Mem Disc</Label>
                <Input
                  placeholder="Enter In Mem Disc"
                  value={formData.inMemDisc}
                  onChange={(e) => handleInputChange("inMemDisc", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>In Sen Disc</Label>
                <Input
                  placeholder="Enter In Sen Disc"
                  value={formData.inSenDisc}
                  onChange={(e) => handleInputChange("inSenDisc", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Other Mem Disc</Label>
                <Input
                  placeholder="Enter Other Mem Disc"
                  value={formData.otherMemDisc}
                  onChange={(e) => handleInputChange("otherMemDisc", e.target.value)}
                />
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Other Lab Disc</Label>
                <Input
                  placeholder="Enter Other Lab Disc"
                  value={formData.otherLabDisc}
                  onChange={(e) => handleInputChange("otherLabDisc", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Remark</Label>
                <Input
                  placeholder="Enter Remark"
                  value={formData.remark}
                  onChange={(e) => handleInputChange("remark", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>
                  Default cut<span className="text-destructive">*</span>
                </Label>
                <Input
                  placeholder="Enter default cut"
                  value={formData.defaultCut}
                  onChange={(e) => handleInputChange("defaultCut", e.target.value)}
                />
              </div>
            </div>

            {/* Diagnostics Entries Table */}
            {diagnosticsEntries.length > 0 && (
              <div className="mt-4 border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Test Name</TableHead>
                      <TableHead>Test Group</TableHead>
                      <TableHead>Sub Group</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Mem Disc</TableHead>
                      <TableHead>Default Cut</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {diagnosticsEntries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>{entry.testName}</TableCell>
                        <TableCell className="capitalize">{entry.testGroup}</TableCell>
                        <TableCell className="uppercase">{entry.subGroup}</TableCell>
                        <TableCell>₹{entry.price}</TableCell>
                        <TableCell>{entry.inMemDisc || "N/A"}</TableCell>
                        <TableCell>{entry.defaultCut || "N/A"}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => removeDiagnosticsEntry(entry.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          <Separator />

          {/* Doctor Cuts Costing Information */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">
              Doctor Cuts Costing Information
            </h3>

            <div className="flex items-center gap-3 mb-4">
              <span className="font-medium text-foreground">Doctor Cuts Details</span>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary hover:text-primary/80 p-0 h-auto"
                onClick={addDoctorCut}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>

            {doctorCuts.map((dc, index) => (
              <div key={dc.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="space-y-2">
                  <Label>
                    Doctor<span className="text-destructive">*</span>
                  </Label>
                  <Input
                    placeholder="Enter Doctor Name"
                    value={dc.doctor}
                    onChange={(e) => updateDoctorCut(dc.id, "doctor", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>
                    Doctor Cut<span className="text-destructive">*</span>
                  </Label>
                  <Input
                    placeholder="Enter Doctors cut"
                    value={dc.cut}
                    onChange={(e) => updateDoctorCut(dc.id, "cut", e.target.value)}
                  />
                </div>
                {index > 0 && (
                  <div className="flex items-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive/80"
                      onClick={() => removeDoctorCut(dc.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleSave}
              className="bg-primary hover:bg-primary/90 px-8"
            >
              Save
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DiagnosticsCreate;
