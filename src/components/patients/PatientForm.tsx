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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Search, Plus, User, TestTube, CreditCard, Trash2, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

type FormSection = "patient" | "test" | "payment";

interface TestItem {
  id: string;
  subGroup: string;
  testName: string;
  referralDoctor: string;
  doctorPayment: string;
  testDate: string;
  discount: string;
  discountAmount: string;
  clinicCut: string;
  price: string;
}

interface PatientData {
  id: string;
  patient_id: string;
  patient_name: string;
  gender: string;
  phone_number: string;
  age: number;
  address: string;
  appointment_id: string | null;
}

const PatientForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isExistingPatient, setIsExistingPatient] = useState(false);
  const [activeSection, setActiveSection] = useState<FormSection>("patient");
  const [isMember, setIsMember] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [bookingId, setBookingId] = useState("");

  // Patient fields
  const [phoneNumber, setPhoneNumber] = useState("");
  const [patientName, setPatientName] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [address, setAddress] = useState("");
  const [appointmentId, setAppointmentId] = useState("");
  const [existingPatientId, setExistingPatientId] = useState<string | null>(null);

  // Saved patient for display
  const [savedPatient, setSavedPatient] = useState<PatientData | null>(null);

  // Test fields
  const [tests, setTests] = useState<TestItem[]>([]);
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
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentStatus, setPaymentStatus] = useState("pending");

  const sections = [
    { id: "patient" as FormSection, label: "Patient Information", icon: User },
    { id: "test" as FormSection, label: "Test Information", icon: TestTube },
    { id: "payment" as FormSection, label: "Payment Information", icon: CreditCard },
  ];

  const generatePatientId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 12; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const generateBookingId = () => {
    const date = new Date();
    const dateStr = date.toISOString().slice(2, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `#DE${dateStr}${random}`;
  };

  const calculateTotals = () => {
    const totalBill = tests.reduce((sum, t) => sum + parseFloat(t.price || "0"), 0);
    const totalDiscount = tests.reduce((sum, t) => sum + parseFloat(t.discountAmount || "0"), 0);
    const totalClinicCut = tests.reduce((sum, t) => sum + parseFloat(t.clinicCut || "0"), 0);
    const dueBill = totalBill - totalDiscount - parseFloat(amountPaid || "0");
    return { totalBill, totalDiscount, totalClinicCut, dueBill };
  };

  const handleSearch = async () => {
    if (!phoneNumber) {
      toast.error("Please enter a phone number to search");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .eq("phone_number", phoneNumber)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setPatientName(data.patient_name);
        setGender(data.gender);
        setAge(data.age.toString());
        setAddress(data.address);
        setAppointmentId(data.appointment_id || "");
        setExistingPatientId(data.id);
        setSavedPatient(data);
        setIsMember(data.is_member || false);
        toast.success("Patient found!");
      } else {
        toast.info("No patient found with this phone number");
      }
    } catch (error: any) {
      toast.error(error.message || "Error searching for patient");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPatient = async () => {
    if (!phoneNumber || !patientName || !gender || !age || !address) {
      toast.error("Please fill all required patient fields");
      return;
    }

    if (!user) {
      toast.error("Please login to add patients");
      navigate("/auth");
      return;
    }

    setIsLoading(true);
    try {
      const patientId = generatePatientId();
      const { data, error } = await supabase
        .from("patients")
        .insert({
          patient_id: patientId,
          user_id: user.id,
          phone_number: phoneNumber,
          patient_name: patientName,
          gender,
          age: parseInt(age),
          address,
          appointment_id: appointmentId || null,
          is_member: isMember,
        })
        .select()
        .single();

      if (error) throw error;

      setSavedPatient(data);
      setExistingPatientId(data.id);
      toast.success("Patient added successfully!");
      setActiveSection("test");
    } catch (error: any) {
      toast.error(error.message || "Error adding patient");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTest = () => {
    if (!subGroup || !testName || !price) {
      toast.error("Please fill required test fields");
      return;
    }

    const newTest: TestItem = {
      id: crypto.randomUUID(),
      subGroup,
      testName,
      referralDoctor,
      doctorPayment,
      testDate,
      discount,
      discountAmount,
      clinicCut,
      price,
    };

    setTests([...tests, newTest]);
    
    // Reset form
    setSubGroup("");
    setTestName("");
    setReferralDoctor("");
    setDoctorPayment("");
    setDiscount("0");
    setDiscountAmount("0.00");
    setClinicCut("0.00");
    setPrice("0");
    
    toast.success("Test added!");
  };

  const handleRemoveTest = (id: string) => {
    setTests(tests.filter(t => t.id !== id));
    toast.success("Test removed");
  };

  const handleRemovePatient = () => {
    setSavedPatient(null);
    setExistingPatientId(null);
    setPhoneNumber("");
    setPatientName("");
    setGender("");
    setAge("");
    setAddress("");
    setAppointmentId("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!savedPatient) {
      toast.error("Please add patient information first");
      setActiveSection("patient");
      return;
    }

    if (tests.length === 0) {
      toast.error("Please add at least one test");
      setActiveSection("test");
      return;
    }

    if (!user) {
      toast.error("Please login to create bookings");
      navigate("/auth");
      return;
    }

    setIsLoading(true);
    try {
      const totals = calculateTotals();
      const newBookingId = generateBookingId();

      // Insert tests
      const testsToInsert = tests.map(t => ({
        patient_id: savedPatient.id,
        sub_group: t.subGroup,
        test_name: t.testName,
        referral_doctor: t.referralDoctor || null,
        doctor_payment: parseFloat(t.doctorPayment || "0"),
        test_date: t.testDate,
        discount_percent: parseFloat(t.discount || "0"),
        discount_amount: parseFloat(t.discountAmount || "0"),
        clinic_cut: parseFloat(t.clinicCut || "0"),
        price: parseFloat(t.price),
      }));

      const { error: testsError } = await supabase
        .from("tests")
        .insert(testsToInsert);

      if (testsError) throw testsError;

      // Insert booking
      const { error: bookingError } = await supabase
        .from("bookings")
        .insert({
          booking_id: newBookingId,
          patient_id: savedPatient.id,
          amount_paid: parseFloat(amountPaid || "0"),
          total_discount: totals.totalDiscount,
          total_bill: totals.totalBill,
          total_clinic_cut: totals.totalClinicCut,
          due_bill: totals.dueBill,
          payment_method: paymentMethod,
          payment_status: paymentStatus,
        });

      if (bookingError) throw bookingError;

      setBookingId(newBookingId);
      setShowSuccessDialog(true);
    } catch (error: any) {
      toast.error(error.message || "Error creating booking");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookAnother = () => {
    setShowSuccessDialog(false);
    setSavedPatient(null);
    setExistingPatientId(null);
    setTests([]);
    setPhoneNumber("");
    setPatientName("");
    setGender("");
    setAge("");
    setAddress("");
    setAppointmentId("");
    setAmountPaid("0");
    setPaymentMethod("cash");
    setPaymentStatus("pending");
    setActiveSection("patient");
  };

  const totals = calculateTotals();

  return (
    <>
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
                onCheckedChange={(checked) => {
                  setIsExistingPatient(checked);
                  handleRemovePatient();
                }}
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
                <Button 
                  type="button" 
                  variant="link" 
                  size="sm" 
                  className="text-primary"
                  onClick={handleAddPatient}
                  disabled={isLoading || !!savedPatient}
                >
                  <Plus className="w-4 h-4 mr-1" /> Add
                </Button>
              </div>

              {/* Saved Patient Display */}
              {savedPatient && (
                <div className="bg-green-soft/50 border border-accent/30 rounded-lg overflow-hidden mb-6">
                  <div className="bg-accent/20 px-4 py-2 text-sm font-medium text-foreground">
                    Patient Information
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-accent/10">
                        <tr>
                          <th className="px-4 py-2 text-left font-medium text-foreground">PATIENT ID</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">PATIENT NAME</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">GENDER</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">PHONE NUMBER</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">AGE</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">ADDRESS</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">APPOINTMENT ID</th>
                          <th className="px-4 py-2"></th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-t border-accent/20">
                          <td className="px-4 py-3">{savedPatient.patient_id}</td>
                          <td className="px-4 py-3">{savedPatient.patient_name}</td>
                          <td className="px-4 py-3 capitalize">{savedPatient.gender}</td>
                          <td className="px-4 py-3">{savedPatient.phone_number}</td>
                          <td className="px-4 py-3">{savedPatient.age}</td>
                          <td className="px-4 py-3">{savedPatient.address}</td>
                          <td className="px-4 py-3">{savedPatient.appointment_id || "--"}</td>
                          <td className="px-4 py-3">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={handleRemovePatient}
                              className="text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {!savedPatient && (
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
                          disabled={isLoading}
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
              )}

              {!savedPatient && (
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
              )}
            </div>
          )}

          {/* Test Information Section */}
          {activeSection === "test" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-4 mb-4">
                <h3 className="text-lg font-semibold text-foreground">Test Information</h3>
                <Button 
                  type="button" 
                  variant="link" 
                  size="sm" 
                  className="text-primary"
                  onClick={handleAddTest}
                >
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
                      <SelectItem value="x-ray">X-Ray</SelectItem>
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

              {/* Tests Table */}
              {tests.length > 0 && (
                <div className="bg-green-soft/50 border border-accent/30 rounded-lg overflow-hidden">
                  <div className="bg-accent/20 px-4 py-2 text-sm font-medium text-foreground">
                    Test Information
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-accent/10">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-foreground">SUB GROUP</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">TEST NAME</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">REFERRAL DOCTOR</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">TEST DATE</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">DISCOUNT(%)</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">CLINIC CUT</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">DISCOUNT AMOUNT</th>
                          <th className="px-3 py-2 text-left font-medium text-foreground">PRICE</th>
                          <th className="px-3 py-2"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {tests.map((test) => (
                          <tr key={test.id} className="border-t border-accent/20">
                            <td className="px-3 py-2 uppercase">{test.subGroup}</td>
                            <td className="px-3 py-2">{test.testName}</td>
                            <td className="px-3 py-2">{test.referralDoctor || "--"}</td>
                            <td className="px-3 py-2">{test.testDate}</td>
                            <td className="px-3 py-2">{test.discount}</td>
                            <td className="px-3 py-2">{test.clinicCut}</td>
                            <td className="px-3 py-2">{test.discountAmount}</td>
                            <td className="px-3 py-2">{test.price}</td>
                            <td className="px-3 py-2">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemoveTest(test.id)}
                                className="text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Payment Information Section */}
          {activeSection === "payment" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-semibold text-foreground">Payment Information</h3>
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
                    value={totals.totalDiscount.toFixed(2)}
                    className="bg-muted/30"
                    readOnly
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="totalBill">Total Bill*</Label>
                  <Input
                    id="totalBill"
                    value={totals.totalBill.toFixed(2)}
                    className="bg-muted/30"
                    readOnly
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="totalClinicCut">Total Clinic cut*</Label>
                  <Input
                    id="totalClinicCut"
                    value={totals.totalClinicCut.toFixed(2)}
                    className="bg-muted/30"
                    readOnly
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dueBill">Due Bill</Label>
                  <Input
                    id="dueBill"
                    value={totals.dueBill.toFixed(2)}
                    readOnly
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

              {/* Payment Summary Table */}
              {tests.length > 0 && (
                <div className="bg-green-soft/50 border border-accent/30 rounded-lg overflow-hidden">
                  <div className="bg-accent/20 px-4 py-2 text-sm font-medium text-foreground">
                    Payment Information
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-accent/10">
                        <tr>
                          <th className="px-4 py-2 text-left font-medium text-foreground">AMOUNT PAID</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">PAYMENT METHOD</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">PAYMENT STATUS</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">TOTAL DISCOUNT</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">TOTAL BILL</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">TOTAL CLINIC CUT</th>
                          <th className="px-4 py-2 text-left font-medium text-foreground">OUTSTANDING AMOUNT</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-t border-accent/20">
                          <td className="px-4 py-3">{amountPaid}</td>
                          <td className="px-4 py-3 capitalize">{paymentMethod}</td>
                          <td className="px-4 py-3 capitalize">{paymentStatus}</td>
                          <td className="px-4 py-3">{totals.totalDiscount.toFixed(2)}</td>
                          <td className="px-4 py-3">{totals.totalBill.toFixed(2)}</td>
                          <td className="px-4 py-3">{totals.totalClinicCut.toFixed(2)}</td>
                          <td className="px-4 py-3">{totals.dueBill.toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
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
                <Button type="submit" variant="gradient" disabled={isLoading}>
                  {isLoading ? "Processing..." : "Complete Booking"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mb-4">
              <Check className="w-6 h-6 text-accent" />
            </div>
            <DialogTitle className="text-center">
              Your Diagnostic <span className="text-primary font-bold">{bookingId}</span> has been booked successfully
            </DialogTitle>
          </DialogHeader>
          <div className="flex justify-center gap-4 mt-6">
            <Button variant="outline" onClick={handleBookAnother}>
              Book Another
            </Button>
            <Button variant="gradient" onClick={() => navigate("/dashboard")}>
              Home
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PatientForm;
