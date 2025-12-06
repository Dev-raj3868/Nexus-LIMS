import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Search, Plus, User, TestTube, CreditCard } from "lucide-react";

type FormSection = "patient" | "test" | "payment";

const PatientForm = () => {
  const [isExistingPatient, setIsExistingPatient] = useState(false);
  const [activeSection, setActiveSection] = useState<FormSection>("patient");
  const [isMember, setIsMember] = useState(false);

  // Patient fields
  const [phoneNumber, setPhoneNumber] = useState("");
  const [patientName, setPatientName] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [address, setAddress] = useState("");
  const [appointmentId, setAppointmentId] = useState("");

  // Test fields
  const [subGroup, setSubGroup] = useState("");
  const [testName, setTestName] = useState("");
  const [referralDoctor, setReferralDoctor] = useState("");
  const [doctorPayment, setDoctorPayment] = useState("");
  const [testDate, setTestDate] = useState(new Date().toISOString().split("T")[0]);
  const [discount, setDiscount] = useState("0");
  const [discountAmount, setDiscountAmount] = useState("0.00");
  const [clinicCut, setClinicCut] = useState("0.00");
  const [price, setPrice] = useState("0");

  // Payment fields
  const [amountPaid, setAmountPaid] = useState("0");
  const [totalDiscount, setTotalDiscount] = useState("0.00");
  const [totalBill, setTotalBill] = useState("200.00");
  const [totalClinicCut, setTotalClinicCut] = useState("200.00");
  const [dueBill, setDueBill] = useState("200.00");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentStatus, setPaymentStatus] = useState("pending");

  const sections = [
    { id: "patient" as FormSection, label: "Patient Information", icon: User },
    { id: "test" as FormSection, label: "Test Information", icon: TestTube },
    { id: "payment" as FormSection, label: "Payment Information", icon: CreditCard },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Patient record saved successfully!");
  };

  const handleSearch = () => {
    if (phoneNumber) {
      toast.info(`Searching for patient with phone: ${phoneNumber}`);
      // Simulate search
      setTimeout(() => {
        setPatientName("John Doe");
        setGender("male");
        setAge("35");
        setAddress("123 Main Street");
        toast.success("Patient found!");
      }, 500);
    }
  };

  return (
    <div className="bg-card rounded-2xl shadow-soft border border-border/50 overflow-hidden">
      {/* Header with Toggle */}
      <div className="p-6 border-b border-border bg-gradient-to-r from-pink-soft to-green-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Patient Registration</h2>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-medium ${!isExistingPatient ? 'text-primary' : 'text-muted-foreground'}`}>
              New Patient
            </span>
            <Switch
              checked={isExistingPatient}
              onCheckedChange={setIsExistingPatient}
              className="data-[state=checked]:bg-accent"
            />
            <span className={`text-sm font-medium ${isExistingPatient ? 'text-accent-foreground' : 'text-muted-foreground'}`}>
              Existing Patient
            </span>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center mt-6">
          {sections.map((section, index) => (
            <div key={section.id} className="flex items-center flex-1">
              <button
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeSection === section.id
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <section.icon className="w-4 h-4" />
                {section.label}
              </button>
              {index < sections.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${
                  sections.findIndex(s => s.id === activeSection) > index 
                    ? 'bg-primary' 
                    : 'bg-border'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        {/* Patient Information Section */}
        {activeSection === "patient" && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-lg font-semibold text-foreground">Patient Information</h3>
              <Button type="button" variant="link" size="sm" className="text-primary">
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number*</Label>
                <div className="relative">
                  <Input
                    id="phone"
                    placeholder={isExistingPatient ? "Search by phone number..." : "+91 XXXXX XXXXX"}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className={isExistingPatient ? "pr-10" : ""}
                    required
                  />
                  {isExistingPatient && (
                    <button
                      type="button"
                      onClick={handleSearch}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Search className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Patient Name*</Label>
                <Input
                  id="name"
                  placeholder="Enter name"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="bg-muted/30"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender*</Label>
                <Select value={gender} onValueChange={setGender} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Age*</Label>
                <Input
                  id="age"
                  placeholder="Age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address*</Label>
                <Input
                  id="address"
                  placeholder="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="max-w-xs">
              <Label htmlFor="appointmentId">Appointment ID</Label>
              <Input
                id="appointmentId"
                placeholder="Search by Appointment ID"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                className="mt-2"
              />
            </div>
          </div>
        )}

        {/* Test Information Section */}
        {activeSection === "test" && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-4 mb-4">
              <h3 className="text-lg font-semibold text-foreground">Test Information</h3>
              <Button type="button" variant="link" size="sm" className="text-primary">
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
              <div className="flex items-center gap-3 ml-auto">
                <span className={`text-sm font-medium ${!isMember ? 'text-primary' : 'text-muted-foreground'}`}>
                  Non-Member
                </span>
                <Switch
                  checked={isMember}
                  onCheckedChange={setIsMember}
                />
                <span className={`text-sm font-medium ${isMember ? 'text-primary' : 'text-muted-foreground'}`}>
                  Member
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="subGroup">Sub Group*</Label>
                <Select value={subGroup} onValueChange={setSubGroup}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blood">Blood Tests</SelectItem>
                    <SelectItem value="urine">Urine Tests</SelectItem>
                    <SelectItem value="imaging">Imaging</SelectItem>
                    <SelectItem value="pathology">Pathology</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="testName">Test Name*</Label>
                <Input
                  id="testName"
                  placeholder="Enter test name"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="referralDoctor">Referral Doctor</Label>
                <Input
                  id="referralDoctor"
                  value={referralDoctor}
                  onChange={(e) => setReferralDoctor(e.target.value)}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="doctorPayment">Doctor Payment</Label>
                <Input
                  id="doctorPayment"
                  value={doctorPayment}
                  onChange={(e) => setDoctorPayment(e.target.value)}
                  className="bg-muted/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label htmlFor="testDate">Test Date</Label>
                <Input
                  id="testDate"
                  type="date"
                  value={testDate}
                  onChange={(e) => setTestDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount">Discount(%)*</Label>
                <Input
                  id="discount"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountAmount">Discount Amount</Label>
                <Input
                  id="discountAmount"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clinicCut">Clinic cut</Label>
                <Input
                  id="clinicCut"
                  value={clinicCut}
                  onChange={(e) => setClinicCut(e.target.value)}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price*</Label>
                <Input
                  id="price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Payment Information Section */}
        {activeSection === "payment" && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-lg font-semibold text-foreground">Payment Information</h3>
              <Button type="button" variant="link" size="sm" className="text-primary">
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amountPaid">Amount Paid*</Label>
                <Input
                  id="amountPaid"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalDiscount">Total Discount*</Label>
                <Input
                  id="totalDiscount"
                  value={totalDiscount}
                  onChange={(e) => setTotalDiscount(e.target.value)}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalBill">Total Bill*</Label>
                <Input
                  id="totalBill"
                  value={totalBill}
                  onChange={(e) => setTotalBill(e.target.value)}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalClinicCut">Total Clinic cut*</Label>
                <Input
                  id="totalClinicCut"
                  value={totalClinicCut}
                  onChange={(e) => setTotalClinicCut(e.target.value)}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueBill">Due Bill</Label>
                <Input
                  id="dueBill"
                  value={dueBill}
                  onChange={(e) => setDueBill(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method*</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentStatus">Payment Status*</Label>
                <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
          <div className="flex gap-2">
            {activeSection !== "patient" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const currentIndex = sections.findIndex(s => s.id === activeSection);
                  if (currentIndex > 0) {
                    setActiveSection(sections[currentIndex - 1].id);
                  }
                }}
              >
                Previous
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            {activeSection !== "payment" ? (
              <Button
                type="button"
                variant="gradient"
                onClick={() => {
                  const currentIndex = sections.findIndex(s => s.id === activeSection);
                  if (currentIndex < sections.length - 1) {
                    setActiveSection(sections[currentIndex + 1].id);
                  }
                }}
              >
                Next
              </Button>
            ) : (
              <Button type="submit" variant="gradient" size="lg">
                Save Patient Record
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default PatientForm;
