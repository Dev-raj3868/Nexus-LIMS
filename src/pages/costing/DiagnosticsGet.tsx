import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IndianRupee, Search } from "lucide-react";

const DiagnosticsGet = () => {
  const [subGroup, setSubGroup] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemCode, setItemCode] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const handleSearch = () => {
    console.log("Searching with:", { subGroup, itemName, itemCode });
    // Search logic will be implemented here
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Header */}
      <div className="flex items-center gap-2 text-sm">
        <IndianRupee className="w-4 h-4 text-primary" />
        <span className="text-primary font-medium">Costing</span>
        <span className="text-muted-foreground">&gt;</span>
        <span className="font-semibold text-foreground">Get Diagnostics Costing Search</span>
      </div>

      {/* Search Card */}
      <Card className="border border-primary/30 shadow-soft">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <Select value={subGroup} onValueChange={setSubGroup}>
                <SelectTrigger>
                  <SelectValue placeholder="Select SubGroup" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cbc">CBC</SelectItem>
                  <SelectItem value="lft">LFT</SelectItem>
                  <SelectItem value="kft">KFT</SelectItem>
                  <SelectItem value="lipid">Lipid Profile</SelectItem>
                  <SelectItem value="thyroid">Thyroid</SelectItem>
                  <SelectItem value="hematology">Hematology</SelectItem>
                  <SelectItem value="biochemistry">Biochemistry</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Item Name"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Item Code"
                value={itemCode}
                onChange={(e) => setItemCode(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex justify-end">
              <Button
                onClick={handleSearch}
                className="bg-primary hover:bg-primary/90"
              >
                Search
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Table */}
      {searchResults.length > 0 && (
        <Card className="border border-border/50 shadow-soft">
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item Code</TableHead>
                  <TableHead>Test Name</TableHead>
                  <TableHead>Sub Group</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Default Cut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {searchResults.map((result, index) => (
                  <TableRow key={index}>
                    <TableCell>{result.itemCode}</TableCell>
                    <TableCell>{result.testName}</TableCell>
                    <TableCell>{result.subGroup}</TableCell>
                    <TableCell>₹{result.price}</TableCell>
                    <TableCell>{result.defaultCut}%</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DiagnosticsGet;
