-- Create diagnostics_costing table for test pricing
CREATE TABLE public.diagnostics_costing (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  test_name TEXT NOT NULL,
  test_group TEXT NOT NULL,
  sub_group TEXT NOT NULL,
  item_code TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  member_discount_percent NUMERIC DEFAULT 0,
  non_member_discount_percent NUMERIC DEFAULT 0,
  doctor_cut_percent NUMERIC DEFAULT 0,
  doctor_cut_amount NUMERIC DEFAULT 0,
  clinic_cut_percent NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create inventory table for stock management
CREATE TABLE public.inventory (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  item_name TEXT NOT NULL,
  item_code TEXT,
  category TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  min_stock_level INTEGER DEFAULT 10,
  unit TEXT DEFAULT 'pcs',
  unit_price NUMERIC DEFAULT 0,
  supplier TEXT,
  expiry_date DATE,
  status TEXT DEFAULT 'in_stock',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.diagnostics_costing ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

-- RLS policies for diagnostics_costing
CREATE POLICY "Users can view their own diagnostics costing" 
ON public.diagnostics_costing 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own diagnostics costing" 
ON public.diagnostics_costing 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own diagnostics costing" 
ON public.diagnostics_costing 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own diagnostics costing" 
ON public.diagnostics_costing 
FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for inventory
CREATE POLICY "Users can view their own inventory" 
ON public.inventory 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own inventory" 
ON public.inventory 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own inventory" 
ON public.inventory 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own inventory" 
ON public.inventory 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create triggers for updated_at
CREATE TRIGGER update_diagnostics_costing_updated_at
BEFORE UPDATE ON public.diagnostics_costing
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_inventory_updated_at
BEFORE UPDATE ON public.inventory
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();