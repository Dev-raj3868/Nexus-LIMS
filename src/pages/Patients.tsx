import PatientForm from "@/components/patients/PatientForm";

const Patients = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Patient Management</h1>
        <p className="text-muted-foreground">Register new patients or search existing records</p>
      </div>
      <PatientForm />
    </div>
  );
};

export default Patients;
