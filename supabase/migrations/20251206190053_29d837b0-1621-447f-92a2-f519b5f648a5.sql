-- Create patients table
CREATE TABLE public.patients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  patient_id TEXT NOT NULL UNIQUE,
  phone_number TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  gender TEXT NOT NULL,
  age INTEGER NOT NULL,
  address TEXT NOT NULL,
  appointment_id TEXT,
  is_member BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create tests table
CREATE TABLE public.tests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  sub_group TEXT NOT NULL,
  test_name TEXT NOT NULL,
  referral_doctor TEXT,
  doctor_payment DECIMAL(10,2) DEFAULT 0,
  test_date DATE NOT NULL DEFAULT CURRENT_DATE,
  discount_percent DECIMAL(5,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  clinic_cut DECIMAL(10,2) DEFAULT 0,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id TEXT NOT NULL UNIQUE,
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  amount_paid DECIMAL(10,2) DEFAULT 0,
  total_discount DECIMAL(10,2) DEFAULT 0,
  total_bill DECIMAL(10,2) NOT NULL,
  total_clinic_cut DECIMAL(10,2) DEFAULT 0,
  due_bill DECIMAL(10,2) DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'cash',
  payment_status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- RLS policies for patients
CREATE POLICY "Users can view their own patients" ON public.patients FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own patients" ON public.patients FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own patients" ON public.patients FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own patients" ON public.patients FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for tests (via patient ownership)
CREATE POLICY "Users can view tests of their patients" ON public.tests FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.patients WHERE patients.id = tests.patient_id AND patients.user_id = auth.uid())
);
CREATE POLICY "Users can create tests for their patients" ON public.tests FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.patients WHERE patients.id = tests.patient_id AND patients.user_id = auth.uid())
);
CREATE POLICY "Users can update tests of their patients" ON public.tests FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.patients WHERE patients.id = tests.patient_id AND patients.user_id = auth.uid())
);
CREATE POLICY "Users can delete tests of their patients" ON public.tests FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.patients WHERE patients.id = tests.patient_id AND patients.user_id = auth.uid())
);

-- RLS policies for bookings (via patient ownership)
CREATE POLICY "Users can view bookings of their patients" ON public.bookings FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.patients WHERE patients.id = bookings.patient_id AND patients.user_id = auth.uid())
);
CREATE POLICY "Users can create bookings for their patients" ON public.bookings FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.patients WHERE patients.id = bookings.patient_id AND patients.user_id = auth.uid())
);
CREATE POLICY "Users can update bookings of their patients" ON public.bookings FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.patients WHERE patients.id = bookings.patient_id AND patients.user_id = auth.uid())
);
CREATE POLICY "Users can delete bookings of their patients" ON public.bookings FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.patients WHERE patients.id = bookings.patient_id AND patients.user_id = auth.uid())
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON public.patients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();