"use client";

import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  MessageSquare,
  Languages,
  FileText,
  Smartphone,
  Menu,
  X,
  Send,
  Mic,
  MicOff,
  FileDown,
  Phone,
  CheckCircle2,
  Clock,
  Users,
  IndianRupee,
  Wheat,
  Heart,
  GraduationCap,
  Home,
  Baby,
  Droplets,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";
import { jsPDF } from "jspdf";

// Navigation items
const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "seva-desk", label: "Seva Desk", icon: MessageSquare },
  { id: "voice", label: "Voice Simulator", icon: Languages },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "whatsapp", label: "WhatsApp Mode", icon: Smartphone },
];

// Mock data for dashboard
const sectorData = [
  { name: "Agriculture", unclaimed: 2847, claimed: 5200, icon: Wheat },
  { name: "Old-Age Pension", unclaimed: 1923, claimed: 4100, icon: Heart },
  { name: "Education", unclaimed: 1456, claimed: 3800, icon: GraduationCap },
  { name: "Housing", unclaimed: 892, claimed: 2100, icon: Home },
  { name: "Maternity", unclaimed: 634, claimed: 1800, icon: Baby },
  { name: "Water & Sanitation", unclaimed: 421, claimed: 1200, icon: Droplets },
];

const monthlyTrend = [
  { month: "Jan", applications: 1200, disbursed: 890 },
  { month: "Feb", applications: 1400, disbursed: 1020 },
  { month: "Mar", applications: 1800, disbursed: 1340 },
  { month: "Apr", applications: 2100, disbursed: 1650 },
  { month: "May", applications: 2400, disbursed: 1980 },
  { month: "Jun", applications: 2800, disbursed: 2340 },
];

const districtData = [
  { name: "Hyderabad", value: 1245 },
  { name: "Warangal", value: 892 },
  { name: "Karimnagar", value: 756 },
  { name: "Nizamabad", value: 634 },
  { name: "Khammam", value: 521 },
];

const CHART_COLORS = ["#4ecdc4", "#f7931e", "#a78bfa", "#34d399", "#fb7185"];

// Welfare schemes database for matching
const welfareSchemes = [
  {
    id: 1,
    name: "Rythu Bandhu",
    category: "Agriculture",
    eligibility: ["farmer", "agriculture", "land", "crop"],
    benefit: "₹10,000 per acre per year",
    description: "Investment support for agriculture",
  },
  {
    id: 2,
    name: "Aasara Pension",
    category: "Old-Age",
    eligibility: ["elderly", "old", "senior", "pension", "60", "age"],
    benefit: "₹2,016 per month",
    description: "Social security pension for elderly citizens",
  },
  {
    id: 3,
    name: "Kalyana Lakshmi",
    category: "Women",
    eligibility: ["marriage", "daughter", "wedding", "girl", "woman"],
    benefit: "₹1,00,116 for marriage",
    description: "Financial assistance for marriage of women",
  },
  {
    id: 4,
    name: "KCR Kit",
    category: "Maternity",
    eligibility: ["pregnant", "baby", "delivery", "maternity", "mother", "child"],
    benefit: "₹12,000 + kit worth ₹2,000",
    description: "Maternal and child health support",
  },
  {
    id: 5,
    name: "Fee Reimbursement",
    category: "Education",
    eligibility: ["student", "college", "education", "study", "fee", "degree"],
    benefit: "Full tuition fee reimbursement",
    description: "Educational fee support for eligible students",
  },
  {
    id: 6,
    name: "2BHK Housing",
    category: "Housing",
    eligibility: ["house", "home", "shelter", "housing", "rent"],
    benefit: "Free 2BHK house",
    description: "Dignity housing for eligible families",
  },
];

// Chat message types
interface Message {
  id: number;
  type: "user" | "bot";
  content: string;
  timestamp: Date;
  schemes?: typeof welfareSchemes;
}

interface UserProfile {
  name: string;
  age: string;
  occupation: string;
  district: string;
  income: string;
  aadhaar: string;
  matchedSchemes: typeof welfareSchemes;
}

export default function GramSevaAI() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      type: "bot",
      content:
        "🙏 Namaste! Welcome to GramSeva AI. I am your AI Welfare Officer. I am here to help you discover government schemes you may be eligible for.\n\nPlease tell me about yourself - your occupation, age, and any specific needs you have.",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "",
    age: "",
    occupation: "",
    district: "",
    income: "",
    aadhaar: "",
    matchedSchemes: [],
  });

  // Voice simulator state
  const [isListening, setIsListening] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<"telugu" | "hindi">("telugu");
  const [transcriptLines, setTranscriptLines] = useState<string[]>([]);
  const [translatedText, setTranslatedText] = useState("");

  // WhatsApp mode state
  const [whatsappMessages, setWhatsappMessages] = useState([
    { type: "received", text: "🙏 GramSeva Bot: Namaste! Reply with your Aadhaar last 4 digits to check your scheme status." },
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Voice simulation phrases
  const teluguPhrases = [
    { telugu: "నమస్కారం...", english: "Greetings..." },
    { telugu: "నేను రైతును...", english: "I am a farmer..." },
    { telugu: "నాకు 55 సంవత్సరాలు...", english: "I am 55 years old..." },
    { telugu: "వరంగల్ జిల్లా నుండి...", english: "From Warangal district..." },
    { telugu: "రైతు బంధు పథకం గురించి...", english: "About Rythu Bandhu scheme..." },
  ];

  const hindiPhrases = [
    { hindi: "नमस्ते...", english: "Greetings..." },
    { hindi: "मैं एक किसान हूं...", english: "I am a farmer..." },
    { hindi: "मेरी उम्र 55 साल है...", english: "I am 55 years old..." },
    { hindi: "वारंगल जिले से...", english: "From Warangal district..." },
    { hindi: "रायथु बंधु योजना के बारे में...", english: "About Rythu Bandhu scheme..." },
  ];

  // Simulate voice transcription
  const startVoiceSimulation = () => {
    setIsListening(true);
    setTranscriptLines([]);
    setTranslatedText("");

    const phrases = selectedLanguage === "telugu" ? teluguPhrases : hindiPhrases;
    let index = 0;

    const interval = setInterval(() => {
      if (index < phrases.length) {
        const phrase = phrases[index];
        const native = selectedLanguage === "telugu" ? phrase.telugu : (phrase as { hindi: string; english: string }).hindi;
        setTranscriptLines((prev) => [...prev, native]);
        setTranslatedText((prev) => prev + (prev ? " " : "") + phrase.english);
        index++;
      } else {
        clearInterval(interval);
        setIsListening(false);
      }
    }, 1200);
  };

  // Match schemes based on user input
  const matchSchemes = (input: string): typeof welfareSchemes => {
    const lowerInput = input.toLowerCase();
    return welfareSchemes.filter((scheme) =>
      scheme.eligibility.some((keyword) => lowerInput.includes(keyword))
    );
  };

  // Extract profile info from message
  const extractProfileInfo = (message: string) => {
    const updates: Partial<UserProfile> = {};

    // Age extraction
    const ageMatch = message.match(/(\d{2})\s*(years?|yrs?|साल|సంవత్సరాలు)/i);
    if (ageMatch) updates.age = ageMatch[1];

    // Occupation extraction
    if (/farmer|రైతు|किसान|agriculture/i.test(message)) updates.occupation = "Farmer";
    if (/student|విద్యార్థి|छात्र/i.test(message)) updates.occupation = "Student";
    if (/elderly|senior|పెద్దవారు|बुजुर्ग/i.test(message)) updates.occupation = "Senior Citizen";

    // District extraction
    const districts = ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam", "Adilabad"];
    districts.forEach((d) => {
      if (message.toLowerCase().includes(d.toLowerCase())) updates.district = d;
    });

    return updates;
  };

  // Handle bot response
  const handleBotResponse = (userMessage: string) => {
    const newUserMessage: Message = {
      id: messages.length + 1,
      type: "user",
      content: userMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setIsTyping(true);

    // Extract profile info
    const profileUpdates = extractProfileInfo(userMessage);
    const matchedSchemes = matchSchemes(userMessage);

    setTimeout(() => {
      setUserProfile((prev) => ({
        ...prev,
        ...profileUpdates,
        matchedSchemes: [...prev.matchedSchemes, ...matchedSchemes].filter(
          (scheme, index, self) => self.findIndex((s) => s.id === scheme.id) === index
        ),
      }));

      let botResponse = "";

      if (matchedSchemes.length > 0) {
        botResponse = `Based on your information, I found ${matchedSchemes.length} scheme(s) you may be eligible for:\n\n`;
        matchedSchemes.forEach((scheme, idx) => {
          botResponse += `${idx + 1}. **${scheme.name}** (${scheme.category})\n   Benefit: ${scheme.benefit}\n   ${scheme.description}\n\n`;
        });
        botResponse +=
          "Would you like me to generate a pre-filled application form for any of these schemes?";
      } else if (profileUpdates.occupation || profileUpdates.age || profileUpdates.district) {
        botResponse = `Thank you for sharing! I have noted that you are ${profileUpdates.occupation ? `a ${profileUpdates.occupation}` : ""} ${profileUpdates.age ? `aged ${profileUpdates.age}` : ""} ${profileUpdates.district ? `from ${profileUpdates.district}` : ""}.\n\nCould you tell me more about your specific needs? For example:\n- Do you need agricultural support?\n- Are you looking for pension benefits?\n- Do you need educational fee assistance?`;
      } else {
        botResponse =
          "I understand. Could you please share more details about:\n1. Your occupation (farmer, student, etc.)\n2. Your age\n3. Your district in Telangana\n4. Any specific welfare needs you have?\n\nThis will help me find the best schemes for you.";
      }

      const newBotMessage: Message = {
        id: messages.length + 2,
        type: "bot",
        content: botResponse,
        timestamp: new Date(),
        schemes: matchedSchemes.length > 0 ? matchedSchemes : undefined,
      };

      setMessages((prev) => [...prev, newBotMessage]);
      setIsTyping(false);
    }, 1500);
  };

  // Send message handler
  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;
    handleBotResponse(inputMessage);
    setInputMessage("");
  };

  // Generate PDF
  const generatePDF = () => {
    const doc = new jsPDF();
    const scheme = userProfile.matchedSchemes[0] || welfareSchemes[0];

    // Header
    doc.setFillColor(78, 205, 196);
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text("Government of Telangana", 105, 15, { align: "center" });
    doc.setFontSize(14);
    doc.text(`${scheme.name} - Application Form`, 105, 28, { align: "center" });

    // Reset colors
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);

    // Form content
    let y = 55;
    const lineHeight = 10;

    doc.text("Application Reference: GS-2024-" + Math.floor(Math.random() * 100000), 20, y);
    y += lineHeight * 2;

    doc.setFontSize(14);
    doc.text("APPLICANT DETAILS", 20, y);
    y += lineHeight;
    doc.setFontSize(11);

    const fields = [
      ["Full Name:", userProfile.name || "____________________"],
      ["Age:", userProfile.age || "____________________"],
      ["Occupation:", userProfile.occupation || "____________________"],
      ["District:", userProfile.district || "____________________"],
      ["Annual Income:", userProfile.income || "____________________"],
      ["Aadhaar (Last 4):", userProfile.aadhaar || "____________________"],
    ];

    fields.forEach(([label, value]) => {
      doc.text(`${label}`, 20, y);
      doc.text(value, 70, y);
      y += lineHeight;
    });

    y += lineHeight;
    doc.setFontSize(14);
    doc.text("SCHEME DETAILS", 20, y);
    y += lineHeight;
    doc.setFontSize(11);

    doc.text(`Scheme Name: ${scheme.name}`, 20, y);
    y += lineHeight;
    doc.text(`Category: ${scheme.category}`, 20, y);
    y += lineHeight;
    doc.text(`Benefit: ${scheme.benefit}`, 20, y);
    y += lineHeight * 2;

    // Declaration
    doc.setFontSize(10);
    doc.text("DECLARATION", 20, y);
    y += lineHeight;
    doc.text(
      "I hereby declare that the information provided above is true to the best of my knowledge.",
      20,
      y,
      { maxWidth: 170 }
    );
    y += lineHeight * 3;

    doc.text("Applicant Signature: ____________________", 20, y);
    doc.text("Date: " + new Date().toLocaleDateString("en-IN"), 130, y);

    // Footer
    doc.setFillColor(78, 205, 196);
    doc.rect(0, 280, 210, 17, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text("Generated by GramSeva AI | Telangana State Government", 105, 290, {
      align: "center",
    });

    doc.save(`${scheme.name.replace(/\s+/g, "_")}_Application.pdf`);
  };

  // Render dashboard
  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Telangana Welfare Dashboard</h1>
          <p className="text-muted-foreground mt-1">Real-time insights on unclaimed government benefits</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          Last updated: {new Date().toLocaleDateString("en-IN")}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Unclaimed</p>
              <p className="text-3xl font-bold text-primary mt-1">₹8,173 Cr</p>
            </div>
            <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <IndianRupee className="h-6 w-6 text-primary" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Across all welfare sectors</p>
        </Card>

        <Card className="bg-card border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Applications</p>
              <p className="text-3xl font-bold text-accent mt-1">24,847</p>
            </div>
            <div className="h-12 w-12 bg-accent/10 rounded-lg flex items-center justify-center">
              <FileText className="h-6 w-6 text-accent" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Awaiting verification</p>
        </Card>

        <Card className="bg-card border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Citizens Helped</p>
              <p className="text-3xl font-bold text-chart-4 mt-1">1.8M+</p>
            </div>
            <div className="h-12 w-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-chart-4" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">This fiscal year</p>
        </Card>

        <Card className="bg-card border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Success Rate</p>
              <p className="text-3xl font-bold text-chart-5 mt-1">89.4%</p>
            </div>
            <div className="h-12 w-12 bg-chart-5/10 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-chart-5" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Application approval rate</p>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sector-wise Unclaimed */}
        <Card className="bg-card border-border p-5">
          <h3 className="text-lg font-medium mb-4">Unclaimed Funds by Sector (in Crores)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={sectorData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis type="number" stroke="#888" />
              <YAxis dataKey="name" type="category" stroke="#888" width={100} fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #333", borderRadius: "8px" }}
                labelStyle={{ color: "#fff" }}
              />
              <Bar dataKey="unclaimed" fill="#4ecdc4" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Monthly Trend */}
        <Card className="bg-card border-border p-5">
          <h3 className="text-lg font-medium mb-4">Monthly Application Trend (2024)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="month" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip
                contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #333", borderRadius: "8px" }}
                labelStyle={{ color: "#fff" }}
              />
              <Area
                type="monotone"
                dataKey="applications"
                stroke="#4ecdc4"
                fill="#4ecdc4"
                fillOpacity={0.3}
                name="Applications"
              />
              <Area
                type="monotone"
                dataKey="disbursed"
                stroke="#f7931e"
                fill="#f7931e"
                fillOpacity={0.3}
                name="Disbursed"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* District Distribution */}
        <Card className="bg-card border-border p-5">
          <h3 className="text-lg font-medium mb-4">Top Districts (Unclaimed in Cr)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={districtData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                dataKey="value"
                label={({ name, value }) => `${name}: ₹${value}`}
                labelLine={false}
              >
                {districtData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #333", borderRadius: "8px" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Sector Cards */}
        <Card className="bg-card border-border p-5 lg:col-span-2">
          <h3 className="text-lg font-medium mb-4">Sector-wise Details</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {sectorData.map((sector, idx) => {
              const Icon = sector.icon;
              return (
                <div
                  key={sector.name}
                  className="bg-secondary/50 rounded-lg p-3 border border-border"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="h-4 w-4" style={{ color: CHART_COLORS[idx % CHART_COLORS.length] }} />
                    <span className="text-sm font-medium">{sector.name}</span>
                  </div>
                  <p className="text-lg font-bold text-primary">₹{sector.unclaimed} Cr</p>
                  <p className="text-xs text-muted-foreground">
                    {Math.round((sector.unclaimed / (sector.unclaimed + sector.claimed)) * 100)}% unclaimed
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );

  // Render Seva Desk
  const renderSevaDesk = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
      {/* Chat Area */}
      <div className="lg:col-span-2 flex flex-col bg-card border border-border rounded-lg overflow-hidden">
        <div className="bg-primary/10 px-5 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-medium">GramSeva AI Assistant</h3>
              <p className="text-xs text-muted-foreground">Your AI Welfare Officer</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.type === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-secondary text-secondary-foreground rounded-bl-sm"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                <p className="text-xs opacity-60 mt-1">
                  {message.timestamp.toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-secondary rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex items-center gap-1">
                  <div className="h-2 w-2 bg-muted-foreground rounded-full typing-dot" />
                  <div className="h-2 w-2 bg-muted-foreground rounded-full typing-dot" />
                  <div className="h-2 w-2 bg-muted-foreground rounded-full typing-dot" />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type your message..."
              className="flex-1 bg-secondary border-border"
            />
            <Button onClick={handleSendMessage} className="bg-primary hover:bg-primary/90">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Profile Sidebar */}
      <div className="bg-card border border-border rounded-lg p-5 space-y-5 overflow-y-auto">
        <h3 className="font-medium text-lg">Your Profile</h3>

        <div className="space-y-3">
          <div className="bg-secondary/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Name</p>
            <Input
              value={userProfile.name}
              onChange={(e) => setUserProfile((p) => ({ ...p, name: e.target.value }))}
              placeholder="Enter your name"
              className="bg-transparent border-0 p-0 h-auto text-sm focus-visible:ring-0"
            />
          </div>

          <div className="bg-secondary/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Age</p>
            <p className="text-sm">{userProfile.age || "Not specified"}</p>
          </div>

          <div className="bg-secondary/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Occupation</p>
            <p className="text-sm">{userProfile.occupation || "Not specified"}</p>
          </div>

          <div className="bg-secondary/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">District</p>
            <p className="text-sm">{userProfile.district || "Not specified"}</p>
          </div>

          <div className="bg-secondary/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Aadhaar (Last 4)</p>
            <Input
              value={userProfile.aadhaar}
              onChange={(e) => setUserProfile((p) => ({ ...p, aadhaar: e.target.value.slice(0, 4) }))}
              placeholder="XXXX"
              maxLength={4}
              className="bg-transparent border-0 p-0 h-auto text-sm focus-visible:ring-0"
            />
          </div>
        </div>

        {/* Matched Schemes */}
        {userProfile.matchedSchemes.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Matched Schemes</h4>
            {userProfile.matchedSchemes.map((scheme) => (
              <div key={scheme.id} className="bg-primary/10 border border-primary/20 rounded-lg p-3">
                <p className="font-medium text-sm text-primary">{scheme.name}</p>
                <p className="text-xs text-muted-foreground">{scheme.benefit}</p>
              </div>
            ))}
          </div>
        )}

        {/* Generate PDF Button */}
        <Button
          onClick={generatePDF}
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          <FileDown className="h-4 w-4 mr-2" />
          Generate Pre-filled Form
        </Button>
      </div>
    </div>
  );

  // Render Voice Simulator
  const renderVoiceSimulator = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Multilingual Voice Simulator</h1>
        <p className="text-muted-foreground mt-2">
          Simulates real-time speech-to-text translation for Telugu and Hindi
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Voice Input Panel */}
        <Card className="bg-card border-border p-6">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <Languages className="h-5 w-5 text-primary" />
            Voice Input
          </h3>

          <div className="flex gap-3 mb-6">
            <Button
              variant={selectedLanguage === "telugu" ? "default" : "outline"}
              onClick={() => setSelectedLanguage("telugu")}
              className={selectedLanguage === "telugu" ? "bg-primary" : ""}
            >
              తెలుగు (Telugu)
            </Button>
            <Button
              variant={selectedLanguage === "hindi" ? "default" : "outline"}
              onClick={() => setSelectedLanguage("hindi")}
              className={selectedLanguage === "hindi" ? "bg-primary" : ""}
            >
              हिंदी (Hindi)
            </Button>
          </div>

          <Button
            onClick={startVoiceSimulation}
            disabled={isListening}
            className={`w-full h-24 text-lg ${
              isListening
                ? "bg-destructive hover:bg-destructive"
                : "bg-primary hover:bg-primary/90"
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-6 w-6 mr-3 animate-pulse" />
                Listening...
              </>
            ) : (
              <>
                <Mic className="h-6 w-6 mr-3" />
                Speak {selectedLanguage === "telugu" ? "Telugu" : "Hindi"}
              </>
            )}
          </Button>

          {/* Native Transcript */}
          <div className="mt-6">
            <p className="text-xs text-muted-foreground mb-2">
              Live Transcript ({selectedLanguage === "telugu" ? "Telugu" : "Hindi"})
            </p>
            <div
              ref={transcriptRef}
              className="bg-secondary rounded-lg p-4 min-h-[120px] font-medium text-lg"
            >
              {transcriptLines.length > 0 ? (
                transcriptLines.map((line, idx) => (
                  <span key={idx} className="block animate-pulse">
                    {line}
                  </span>
                ))
              ) : (
                <span className="text-muted-foreground text-sm">
                  Click the button above to start voice simulation...
                </span>
              )}
            </div>
          </div>
        </Card>

        {/* Translation Panel */}
        <Card className="bg-card border-border p-6">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            English Translation
          </h3>

          <div className="bg-secondary rounded-lg p-4 min-h-[200px]">
            {translatedText ? (
              <p className="text-foreground leading-relaxed">{translatedText}</p>
            ) : (
              <p className="text-muted-foreground text-sm">
                Translation will appear here in real-time as you speak...
              </p>
            )}
          </div>

          {translatedText && (
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm text-chart-4">
                <CheckCircle2 className="h-4 w-4" />
                Translation complete
              </div>
              <Button
                onClick={() => {
                  setActiveSection("seva-desk");
                  handleBotResponse(translatedText);
                }}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Send to Seva Desk Chat
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Info Card */}
      <Card className="bg-primary/5 border-primary/20 p-5">
        <h4 className="font-medium text-primary mb-2">How It Works</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>1. Select your preferred language (Telugu or Hindi)</li>
          <li>2. Click the microphone button to start the voice simulation</li>
          <li>3. Watch as your speech is transcribed and translated in real-time</li>
          <li>4. The translated text can be sent directly to the Seva Desk chat</li>
        </ul>
      </Card>
    </div>
  );

  // Render Documents
  const renderDocuments = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Document Auto-Fill Generator</h1>
        <p className="text-muted-foreground mt-2">
          Generate pre-filled application forms based on your conversation
        </p>
      </div>

      {/* Profile Form */}
      <Card className="bg-card border-border p-6">
        <h3 className="font-medium mb-4">Applicant Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Full Name</label>
            <Input
              value={userProfile.name}
              onChange={(e) => setUserProfile((p) => ({ ...p, name: e.target.value }))}
              placeholder="Enter your full name"
              className="bg-secondary border-border"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Age</label>
            <Input
              value={userProfile.age}
              onChange={(e) => setUserProfile((p) => ({ ...p, age: e.target.value }))}
              placeholder="Enter your age"
              className="bg-secondary border-border"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Occupation</label>
            <Input
              value={userProfile.occupation}
              onChange={(e) => setUserProfile((p) => ({ ...p, occupation: e.target.value }))}
              placeholder="Enter your occupation"
              className="bg-secondary border-border"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">District</label>
            <Input
              value={userProfile.district}
              onChange={(e) => setUserProfile((p) => ({ ...p, district: e.target.value }))}
              placeholder="Enter your district"
              className="bg-secondary border-border"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Annual Income</label>
            <Input
              value={userProfile.income}
              onChange={(e) => setUserProfile((p) => ({ ...p, income: e.target.value }))}
              placeholder="Enter annual income"
              className="bg-secondary border-border"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Aadhaar (Last 4 digits)</label>
            <Input
              value={userProfile.aadhaar}
              onChange={(e) => setUserProfile((p) => ({ ...p, aadhaar: e.target.value.slice(0, 4) }))}
              placeholder="XXXX"
              maxLength={4}
              className="bg-secondary border-border"
            />
          </div>
        </div>
      </Card>

      {/* Available Schemes */}
      <Card className="bg-card border-border p-6">
        <h3 className="font-medium mb-4">Available Schemes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {welfareSchemes.map((scheme) => (
            <div
              key={scheme.id}
              className="bg-secondary/50 border border-border rounded-lg p-4 hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => {
                setUserProfile((p) => ({
                  ...p,
                  matchedSchemes: p.matchedSchemes.some((s) => s.id === scheme.id)
                    ? p.matchedSchemes
                    : [...p.matchedSchemes, scheme],
                }));
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-primary">{scheme.name}</h4>
                {userProfile.matchedSchemes.some((s) => s.id === scheme.id) && (
                  <CheckCircle2 className="h-4 w-4 text-chart-4" />
                )}
              </div>
              <p className="text-sm text-muted-foreground">{scheme.description}</p>
              <p className="text-sm text-accent mt-2">{scheme.benefit}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Generate Button */}
      <Button
        onClick={generatePDF}
        size="lg"
        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-14 text-lg"
      >
        <FileDown className="h-5 w-5 mr-2" />
        Generate Pre-filled Application Form (PDF)
      </Button>
    </div>
  );

  // Render WhatsApp Mode
  const renderWhatsAppMode = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-foreground">WhatsApp & SMS Mode</h1>
        <p className="text-muted-foreground mt-2">
          Low-bandwidth interface mockup for remote villages
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* WhatsApp Interface */}
        <Card className="bg-card border-border overflow-hidden">
          <div className="bg-[#075e54] px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                <Smartphone className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-medium text-white">GramSeva Bot</h3>
                <p className="text-xs text-white/70">WhatsApp Business</p>
              </div>
            </div>
          </div>

          <div
            className="bg-[#0b141a] p-4 min-h-[400px] space-y-3"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          >
            {whatsappMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.type === "sent" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 ${
                    msg.type === "sent"
                      ? "bg-[#005c4b] text-white rounded-br-sm"
                      : "bg-[#202c33] text-white rounded-bl-sm"
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                  <p className="text-[10px] text-white/50 text-right mt-1">
                    {new Date().toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#202c33] px-3 py-2 flex items-center gap-2">
            <Input
              placeholder="Type a message"
              className="bg-[#2a3942] border-0 text-white placeholder:text-white/50"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.target as HTMLInputElement).value) {
                  const value = (e.target as HTMLInputElement).value;
                  setWhatsappMessages((prev) => [...prev, { type: "sent", text: value }]);
                  (e.target as HTMLInputElement).value = "";
                  setTimeout(() => {
                    setWhatsappMessages((prev) => [
                      ...prev,
                      {
                        type: "received",
                        text: "✅ Thank you! Your request has been received. You will get an SMS update within 24 hours. Reply HELP for more options.",
                      },
                    ]);
                  }, 1000);
                }
              }}
            />
            <Button size="icon" className="bg-[#00a884] hover:bg-[#00a884]/90 rounded-full">
              <Send className="h-4 w-4 text-white" />
            </Button>
          </div>
        </Card>

        {/* SMS Interface */}
        <Card className="bg-card border-border overflow-hidden">
          <div className="bg-secondary px-4 py-3 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium">SMS Service</h3>
                <p className="text-xs text-muted-foreground">Offline Mode</p>
              </div>
            </div>
          </div>

          <div className="p-4 space-y-4 min-h-[400px]">
            <div className="bg-secondary rounded-lg p-4">
              <p className="text-xs text-muted-foreground mb-2">Incoming SMS from GRAMSEVA</p>
              <p className="text-sm">
                Namaste! Check your scheme status by sending:
                <br />
                {"STATUS <Aadhaar Last 4>"} to 1800-XXX-XXXX
              </p>
            </div>

            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
              <p className="text-xs text-muted-foreground mb-2">Sample Reply Format</p>
              <code className="text-sm text-primary">STATUS 1234</code>
            </div>

            <div className="bg-secondary rounded-lg p-4">
              <p className="text-xs text-muted-foreground mb-2">Response</p>
              <p className="text-sm">
                ✅ Rythu Bandhu: APPROVED
                <br />
                Amount: ₹10,000
                <br />
                Status: Credited to A/C XX4567
                <br />
                Date: 15-Jan-2024
              </p>
            </div>

            <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 mt-4">
              <p className="font-medium text-accent text-sm mb-2">Quick Commands</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>{"• STATUS <Aadhaar> - Check application status"}</li>
                <li>• SCHEMES - List available schemes</li>
                <li>{"• APPLY <Scheme Code> - Start application"}</li>
                <li>• HELP - Get assistance</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Info Banner */}
      <Card className="bg-primary/5 border-primary/20 p-5">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <Smartphone className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h4 className="font-medium text-primary mb-1">Designed for Rural Access</h4>
            <p className="text-sm text-muted-foreground">
              This interface is optimized for 2G networks and basic smartphones. Citizens in remote
              areas can check scheme status, apply for benefits, and receive updates via WhatsApp or
              simple SMS - no internet required for SMS mode.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );

  // Render current section
  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return renderDashboard();
      case "seva-desk":
        return renderSevaDesk();
      case "voice":
        return renderVoiceSimulator();
      case "documents":
        return renderDocuments();
      case "whatsapp":
        return renderWhatsAppMode();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-20"
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          <div className={`flex items-center gap-3 ${!sidebarOpen && "lg:justify-center"}`}>
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">G</span>
            </div>
            <span className={`font-semibold text-lg ${!sidebarOpen && "lg:hidden"}`}>
              GramSeva AI
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Nav Items */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                } ${!sidebarOpen && "lg:justify-center"}`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className={`text-sm ${!sidebarOpen && "lg:hidden"}`}>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border">
          <div className={`text-xs text-muted-foreground ${!sidebarOpen && "lg:text-center"}`}>
            <p className={!sidebarOpen ? "lg:hidden" : ""}>Government of Telangana</p>
            <p className={`text-primary ${!sidebarOpen ? "lg:hidden" : ""}`}>v1.0.0</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 lg:px-6 shrink-0">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-medium">
                {navItems.find((item) => item.id === activeSection)?.label}
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                AI-powered welfare assistance for rural Telangana
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden md:block">
              Helpline: 1800-XXX-XXXX
            </span>
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-sm font-medium text-primary">TS</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">{renderSection()}</div>
      </main>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
