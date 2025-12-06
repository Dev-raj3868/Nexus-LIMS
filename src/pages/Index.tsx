import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import nexusLogo from "@/assets/nexus-logo.jpg";
import { ArrowRight, TestTube, FileText, Users, BarChart3 } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Patient Management",
    description: "Efficiently manage patient records with quick registration and search functionality",
  },
  {
    icon: TestTube,
    title: "Test Processing",
    description: "Streamline sample collection and test processing workflows",
  },
  {
    icon: FileText,
    title: "Report Generation",
    description: "Generate professional lab reports with customizable templates",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Track lab performance with real-time analytics and insights",
  },
];

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen gradient-hero">
      {/* Header */}
      <header className="container mx-auto px-6 py-4">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden shadow-soft">
              <img src={nexusLogo} alt="Nexus" className="w-full h-full object-cover" />
            </div>
            <span className="text-2xl font-bold text-foreground">Nexus</span>
          </div>
          <Button variant="gradient" onClick={() => navigate("/auth")}>
            Get Started <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto animate-slide-up">
          <span className="inline-block px-4 py-2 rounded-full bg-pink-soft text-primary text-sm font-medium mb-6">
            Laboratory Information Management System
          </span>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Streamline Your
            <span className="gradient-primary bg-clip-text text-transparent"> Lab Operations</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Nexus LIMS helps laboratory personnel manage patient samples, generate reports, 
            and track billing with an intuitive, modern interface.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Button variant="gradient" size="lg" onClick={() => navigate("/auth")}>
              Start Free Trial <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button variant="outline" size="lg">
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Everything You Need to Run Your Lab
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Powerful features designed specifically for laboratory workflows
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-card p-6 rounded-2xl border border-border/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-soft to-green-soft flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="bg-card rounded-3xl shadow-medium border border-border/50 p-12 text-center gradient-card">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to Transform Your Lab?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Join hundreds of laboratories already using Nexus to streamline their operations
          </p>
          <Button variant="gradient" size="lg" onClick={() => navigate("/auth")}>
            Get Started Today <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-8 border-t border-border">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full overflow-hidden">
              <img src={nexusLogo} alt="Nexus" className="w-full h-full object-cover" />
            </div>
            <span className="font-semibold text-foreground">Nexus LIMS</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Nexus Laboratory Information Management System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
