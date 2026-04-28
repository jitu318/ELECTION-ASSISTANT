import { useState, useEffect, useRef, useCallback } from "react";

const TOPICS = [
  { id: "what", icon: "🏛️", label: "What are Elections?", color: "#E8C547" },
  { id: "why", icon: "⚖️", label: "Why Elections Matter", color: "#4ECDC4" },
  { id: "types", icon: "🗂️", label: "Types of Elections", color: "#FF6B6B" },
  { id: "register", icon: "📋", label: "Voter Registration", color: "#A8E6CF" },
  { id: "eligibility", icon: "✅", label: "Eligibility Criteria", color: "#FFD93D" },
  { id: "timeline", icon: "📅", label: "Election Timeline", color: "#C3B1E1" },
  { id: "nomination", icon: "📝", label: "Nomination Process", color: "#F7C59F" },
  { id: "campaign", icon: "📣", label: "Campaigning", color: "#88D8B0" },
  { id: "voting", icon: "🗳️", label: "Voting Methods", color: "#FF9A9E" },
  { id: "counting", icon: "🔢", label: "Vote Counting", color: "#A1C4FD" },
  { id: "results", icon: "🏆", label: "Result Declaration", color: "#FBC2EB" },
  { id: "commission", icon: "🏢", label: "Election Commission", color: "#84FAB0" },
  { id: "rights", icon: "🤝", label: "Rights & Duties", color: "#F093FB" },
  { id: "faq", icon: "❓", label: "Common FAQs", color: "#4facfe" },
];

const TIMELINE_STEPS = [
  { phase: "Announcement", days: "90 days before", desc: "Election dates officially announced by the Election Commission", icon: "📢" },
  { phase: "Model Code", days: "89 days before", desc: "Model Code of Conduct comes into effect immediately", icon: "📜" },
  { phase: "Nomination", days: "75 days before", desc: "Candidates file nomination papers at returning officer offices", icon: "📝" },
  { phase: "Scrutiny", days: "72 days before", desc: "Nomination papers are scrutinized for validity", icon: "🔍" },
  { phase: "Withdrawal", days: "69 days before", desc: "Last date for withdrawal of candidature", icon: "🚪" },
  { phase: "Campaigning", days: "68–2 days before", desc: "Candidates actively campaign to win voter support", icon: "📣" },
  { phase: "Silence Period", days: "48 hours before", desc: "Campaigning stops — silence period begins", icon: "🤫" },
  { phase: "Polling Day", days: "Election Day", desc: "Voters cast their ballots at designated polling booths", icon: "🗳️" },
  { phase: "Counting", days: "Count Day", desc: "Votes are counted under strict supervision", icon: "🔢" },
  { phase: "Results", days: "Result Day", desc: "Winners are declared and certificates issued", icon: "🏆" },
];

const SYSTEM_PROMPT = `You are ElectoGuide AI — a friendly, knowledgeable, and engaging Election Process Assistant. Your mission is to make the complex world of elections simple, clear, and exciting for everyone, from first-time voters to students researching civics.

Guidelines:
- Use clear, simple language accessible to beginners and students
- Structure answers with emojis, bullet points, and clear sections when helpful
- Be warm, encouraging, and enthusiastic about civic participation
- Always relate information to real democratic values
- Keep answers concise but thorough (3–6 paragraphs max)
- For India-specific questions, include Indian election context (ECI, EVMs, NOTA, etc.)
- End responses with a relevant follow-up question or actionable tip
- Never be political or partisan — remain neutral and factual
- Format with markdown for clarity: use **bold** for key terms, bullet points for lists`;

export default function ElectionAssistant() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState("home");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "👋 Welcome to **ElectoGuide AI** — your ultimate election learning companion!\n\nI'm here to guide you through every aspect of the democratic process — from understanding what elections are to how your single vote can change history.\n\n**What would you like to explore today?** You can:\n- Ask me any election-related question\n- Browse topics using the sidebar\n- Explore the election timeline\n\n🗳️ *Democracy is not a spectator sport — let's learn together!*",
      id: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [timelineVisible, setTimelineVisible] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    const userMsg = { role: "user", content: userText, id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: history,
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "I couldn't get a response. Please try again.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply, id: Date.now() }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "⚠️ Connection error. Please check your network and try again.", id: Date.now() }]);
    }
    setLoading(false);
  }, [input, messages, loading]);

  const askTopic = (topic) => {
    setActiveTopic(topic.id);
    setActiveTab("chat");
    const prompts = {
      what: "Explain what elections are in simple terms. Why were they created and how do they work?",
      why: "Why are elections important for democracy? What happens to society without free elections?",
      types: "What are the different types of elections? Explain general elections, by-elections, local body elections, etc.",
      register: "Walk me through the voter registration process step by step. How do I register to vote?",
      eligibility: "What are the eligibility criteria to vote? Who can and cannot vote?",
      timeline: "Explain the complete election timeline from announcement to result declaration.",
      nomination: "How does the nomination process work for candidates who want to contest elections?",
      campaign: "How does political campaigning work? What are the rules and regulations?",
      voting: "What are the different methods of voting — EVM, ballot paper, postal ballot, etc.?",
      counting: "How are votes counted after election day? Explain the entire counting process.",
      results: "How are election results declared? What happens after counting is complete?",
      commission: "What is the Election Commission and what role does it play in elections?",
      rights: "What are the rights and responsibilities of voters in a democracy?",
      faq: "Give me the top 10 most common questions people have about elections and answer them clearly.",
    };
    sendMessage(prompts[topic.id] || `Tell me about ${topic.label}`);
  };

  const filteredTopics = TOPICS.filter((t) =>
    t.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\n\n/g, "</p><p>")
      .replace(/\n- /g, "<br/>• ")
      .replace(/\n/g, "<br/>");
  };

  const theme = {
    bg: darkMode ? "#0A0E1A" : "#F0F4FF",
    surface: darkMode ? "#111827" : "#FFFFFF",
    surface2: darkMode ? "#1A2235" : "#F8FAFF",
    border: darkMode ? "#1E2D45" : "#E2E8F0",
    text: darkMode ? "#E8EDF7" : "#1A202C",
    textMuted: darkMode ? "#6B7FA3" : "#718096",
    accent: "#4F8EF7",
    gold: "#E8C547",
    teal: "#4ECDC4",
    coral: "#FF6B6B",
  };

  const styles = {
    app: {
      minHeight: "100vh",
      background: theme.bg,
      color: theme.text,
      fontFamily: "'Outfit', 'DM Sans', system-ui, sans-serif",
      display: "flex",
      flexDirection: "column",
      transition: "all 0.3s ease",
    },
    header: {
      background: darkMode
        ? "linear-gradient(135deg, #0D1B3E 0%, #111827 100%)"
        : "linear-gradient(135deg, #1A3A8C 0%, #2563EB 100%)",
      borderBottom: `1px solid ${theme.border}`,
      padding: "0 24px",
      height: "72px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      zIndex: 100,
      backdropFilter: "blur(20px)",
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      fontWeight: 800,
      fontSize: "22px",
      color: "#FFFFFF",
      letterSpacing: "-0.5px",
    },
    logoIcon: {
      width: "42px",
      height: "42px",
      borderRadius: "12px",
      background: "linear-gradient(135deg, #E8C547, #F59E0B)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "22px",
      boxShadow: "0 4px 15px rgba(232,197,71,0.4)",
    },
    badge: {
      background: "linear-gradient(135deg, #4F8EF7, #7C3AED)",
      color: "#fff",
      fontSize: "10px",
      fontWeight: 700,
      padding: "2px 8px",
      borderRadius: "20px",
      letterSpacing: "0.5px",
    },
    headerRight: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    iconBtn: {
      width: "38px",
      height: "38px",
      borderRadius: "10px",
      border: `1px solid rgba(255,255,255,0.15)`,
      background: "rgba(255,255,255,0.08)",
      color: "#fff",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "18px",
      transition: "all 0.2s",
    },
    main: {
      display: "flex",
      flex: 1,
      overflow: "hidden",
      height: "calc(100vh - 72px)",
    },
    sidebar: {
      width: sidebarOpen ? "280px" : "0px",
      minWidth: sidebarOpen ? "280px" : "0px",
      background: theme.surface,
      borderRight: `1px solid ${theme.border}`,
      overflowY: "auto",
      overflowX: "hidden",
      transition: "all 0.3s ease",
      display: "flex",
      flexDirection: "column",
    },
    sidebarInner: {
      padding: "20px 16px",
      minWidth: "248px",
      opacity: sidebarOpen ? 1 : 0,
      transition: "opacity 0.2s ease",
    },
    searchBox: {
      background: theme.surface2,
      border: `1px solid ${theme.border}`,
      borderRadius: "12px",
      padding: "10px 14px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginBottom: "20px",
    },
    searchInput: {
      background: "transparent",
      border: "none",
      outline: "none",
      color: theme.text,
      fontSize: "14px",
      flex: 1,
      fontFamily: "inherit",
    },
    sectionLabel: {
      fontSize: "10px",
      fontWeight: 700,
      letterSpacing: "1.5px",
      color: theme.textMuted,
      marginBottom: "10px",
      textTransform: "uppercase",
    },
    topicCard: (topic, active) => ({
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "10px 12px",
      borderRadius: "12px",
      cursor: "pointer",
      marginBottom: "4px",
      background: active === topic.id
        ? `${topic.color}22`
        : "transparent",
      border: active === topic.id
        ? `1px solid ${topic.color}55`
        : "1px solid transparent",
      transition: "all 0.2s ease",
    }),
    topicIcon: (color) => ({
      width: "34px",
      height: "34px",
      borderRadius: "9px",
      background: `${color}22`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "16px",
      flexShrink: 0,
      border: `1px solid ${color}33`,
    }),
    content: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    },
    tabBar: {
      display: "flex",
      borderBottom: `1px solid ${theme.border}`,
      background: theme.surface,
      padding: "0 20px",
    },
    tab: (active) => ({
      padding: "14px 20px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: active ? 700 : 500,
      color: active ? theme.accent : theme.textMuted,
      borderBottom: active ? `2px solid ${theme.accent}` : "2px solid transparent",
      transition: "all 0.2s",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      whiteSpace: "nowrap",
    }),
    chatArea: {
      flex: 1,
      overflowY: "auto",
      padding: "24px",
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    },
    msgBubble: (role) => ({
      display: "flex",
      gap: "12px",
      alignItems: "flex-start",
      flexDirection: role === "user" ? "row-reverse" : "row",
      animation: "fadeSlideIn 0.3s ease",
    }),
    avatar: (role) => ({
      width: "38px",
      height: "38px",
      borderRadius: "12px",
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "18px",
      background: role === "user"
        ? "linear-gradient(135deg, #4F8EF7, #7C3AED)"
        : "linear-gradient(135deg, #E8C547, #F59E0B)",
      boxShadow: role === "user"
        ? "0 4px 12px rgba(79,142,247,0.3)"
        : "0 4px 12px rgba(232,197,71,0.3)",
    }),
    bubble: (role) => ({
      maxWidth: "75%",
      padding: "14px 18px",
      borderRadius: role === "user" ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
      background: role === "user"
        ? "linear-gradient(135deg, #4F8EF7, #7C3AED)"
        : theme.surface2,
      color: role === "user" ? "#fff" : theme.text,
      fontSize: "14.5px",
      lineHeight: "1.65",
      border: role === "user" ? "none" : `1px solid ${theme.border}`,
      boxShadow: "0 2px 12px rgba(0,0,0,0.12)",
    }),
    inputArea: {
      padding: "16px 24px",
      background: theme.surface,
      borderTop: `1px solid ${theme.border}`,
      display: "flex",
      gap: "12px",
      alignItems: "flex-end",
    },
    textInput: {
      flex: 1,
      background: theme.surface2,
      border: `1px solid ${theme.border}`,
      borderRadius: "16px",
      padding: "12px 18px",
      color: theme.text,
      fontSize: "14.5px",
      outline: "none",
      resize: "none",
      fontFamily: "inherit",
      lineHeight: "1.5",
      maxHeight: "120px",
      transition: "border-color 0.2s",
    },
    sendBtn: {
      width: "46px",
      height: "46px",
      borderRadius: "14px",
      border: "none",
      background: loading
        ? theme.border
        : "linear-gradient(135deg, #4F8EF7, #7C3AED)",
      color: "#fff",
      cursor: loading ? "not-allowed" : "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "20px",
      flexShrink: 0,
      transition: "all 0.2s",
      boxShadow: loading ? "none" : "0 4px 14px rgba(79,142,247,0.4)",
    },
    homeGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
      gap: "16px",
      padding: "24px",
      overflowY: "auto",
    },
    heroCard: {
      background: "linear-gradient(135deg, #0D1B3E 0%, #1A3A8C 50%, #2563EB 100%)",
      borderRadius: "20px",
      padding: "32px",
      gridColumn: "1 / -1",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "20px",
      overflow: "hidden",
      position: "relative",
    },
    gridCard: (color) => ({
      background: theme.surface,
      border: `1px solid ${theme.border}`,
      borderRadius: "16px",
      padding: "20px",
      cursor: "pointer",
      transition: "all 0.25s ease",
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      position: "relative",
      overflow: "hidden",
    }),
    timelineContainer: {
      padding: "24px",
      overflowY: "auto",
    },
    timelineItem: (i) => ({
      display: "flex",
      gap: "16px",
      marginBottom: "24px",
      animation: `fadeSlideIn 0.4s ease ${i * 0.08}s both`,
    }),
    timelineLine: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      flexShrink: 0,
    },
    timelineDot: (i) => ({
      width: "46px",
      height: "46px",
      borderRadius: "14px",
      background: `linear-gradient(135deg, ${TIMELINE_STEPS[i % TIMELINE_STEPS.length] ? "#4F8EF7" : "#E8C547"}, #7C3AED)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "20px",
      flexShrink: 0,
      boxShadow: "0 4px 14px rgba(79,142,247,0.25)",
    }),
    timelineConnector: {
      width: "2px",
      flex: 1,
      background: `linear-gradient(to bottom, ${theme.accent}44, transparent)`,
      marginTop: "4px",
      minHeight: "24px",
    },
    timelineContent: {
      background: theme.surface,
      border: `1px solid ${theme.border}`,
      borderRadius: "16px",
      padding: "16px 20px",
      flex: 1,
    },
    quickChip: (color) => ({
      padding: "8px 14px",
      borderRadius: "20px",
      background: `${color}18`,
      border: `1px solid ${color}44`,
      color: color,
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
      transition: "all 0.2s",
      whiteSpace: "nowrap",
    }),
  };

  const quickQuestions = [
    { text: "How do I register to vote? 📋", color: theme.teal },
    { text: "What is NOTA? 🗳️", color: theme.gold },
    { text: "What is EVM? 💻", color: theme.coral },
    { text: "Who runs elections in India? 🏢", color: "#A8E6CF" },
    { text: "Can NRIs vote? ✈️", color: "#C3B1E1" },
    { text: "What is Model Code? 📜", color: "#F7C59F" },
  ];

  return (
    <div style={styles.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2A3A5E; border-radius: 10px; }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes floatBall {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(5deg); }
        }
        .topic-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.15) !important;
        }
        .grid-card:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 12px 32px rgba(0,0,0,0.2) !important;
        }
        .quick-chip:hover {
          transform: translateY(-2px);
          filter: brightness(1.15);
        }
        .send-btn:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 6px 20px rgba(79,142,247,0.5) !important;
        }
        .icon-btn:hover {
          background: rgba(255,255,255,0.15) !important;
          transform: scale(1.05);
        }
        textarea:focus {
          border-color: #4F8EF7 !important;
          box-shadow: 0 0 0 3px rgba(79,142,247,0.15);
        }
        .tab:hover { color: #4F8EF7 !important; }
        .loading-dots span {
          display: inline-block;
          width: 8px; height: 8px;
          border-radius: 50%;
          background: #4F8EF7;
          margin: 0 2px;
          animation: pulse 1.2s ease-in-out infinite;
        }
        .loading-dots span:nth-child(2) { animation-delay: 0.2s; }
        .loading-dots span:nth-child(3) { animation-delay: 0.4s; }
        .hero-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.4;
        }
      `}</style>

      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>🗳️</div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              ElectoGuide
              <span style={styles.badge}>AI</span>
            </div>
            <div style={{ fontSize: "11px", fontWeight: 400, opacity: 0.7, marginTop: "-2px" }}>
              Your Election Learning Companion
            </div>
          </div>
        </div>
        <div style={styles.headerRight}>
          <div
            className="icon-btn"
            style={styles.iconBtn}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Toggle Sidebar"
          >☰</div>
          <div
            className="icon-btn"
            style={styles.iconBtn}
            onClick={() => setDarkMode(!darkMode)}
            title="Toggle Theme"
          >{darkMode ? "☀️" : "🌙"}</div>
          <div style={{
            background: "linear-gradient(135deg, rgba(79,142,247,0.2), rgba(124,58,237,0.2))",
            border: "1px solid rgba(79,142,247,0.3)",
            borderRadius: "10px",
            padding: "6px 14px",
            fontSize: "13px",
            fontWeight: 600,
            color: "#93C5FD",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}>
            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#4ECDC4", animation: "pulse 2s infinite", display: "inline-block" }}></span>
            Live AI
          </div>
        </div>
      </header>

      <div style={styles.main}>
        {/* SIDEBAR */}
        <aside style={styles.sidebar}>
          <div style={styles.sidebarInner}>
            <div style={styles.searchBox}>
              <span style={{ fontSize: "16px", opacity: 0.5 }}>🔍</span>
              <input
                style={styles.searchInput}
                placeholder="Search topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div style={styles.sectionLabel}>📚 Topics</div>
            {filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="topic-card"
                style={styles.topicCard(topic, activeTopic)}
                onClick={() => askTopic(topic)}
              >
                <div style={styles.topicIcon(topic.color)}>{topic.icon}</div>
                <span style={{ fontSize: "13.5px", fontWeight: 500, color: theme.text }}>{topic.label}</span>
              </div>
            ))}
            <div style={{ marginTop: "24px", padding: "16px", background: "linear-gradient(135deg, #4F8EF722, #7C3AED22)", borderRadius: "14px", border: "1px solid #4F8EF733" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color: theme.accent, marginBottom: "6px" }}>💡 Did You Know?</div>
              <div style={{ fontSize: "12px", color: theme.textMuted, lineHeight: "1.6" }}>
                India has the world's largest democratic electorate — over 970 million registered voters!
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div style={styles.content}>
          {/* TAB BAR */}
          <div style={styles.tabBar}>
            {[
              { id: "home", label: "🏠 Home" },
              { id: "chat", label: "💬 AI Chat" },
              { id: "timeline", label: "📅 Timeline" },
              { id: "guide", label: "📖 Quick Guide" },
            ].map((tab) => (
              <div
                key={tab.id}
                className="tab"
                style={styles.tab(activeTab === tab.id)}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </div>
            ))}
          </div>

          {/* HOME TAB */}
          {activeTab === "home" && (
            <div style={styles.homeGrid}>
              {/* Hero */}
              <div style={styles.heroCard}>
                <div className="hero-orb" style={{ width: 300, height: 300, background: "#4F8EF7", top: -100, right: 100 }} />
                <div className="hero-orb" style={{ width: 200, height: 200, background: "#E8C547", bottom: -80, right: 0 }} />
                <div style={{ position: "relative", zIndex: 1 }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "2px", color: "#93C5FD", marginBottom: "10px", textTransform: "uppercase" }}>
                    🏛️ Powered by AI · Built for Democracy
                  </div>
                  <h1 style={{ fontSize: "32px", fontWeight: 900, color: "#fff", lineHeight: 1.2, marginBottom: "12px", letterSpacing: "-1px" }}>
                    Understand Elections.<br />
                    <span style={{ background: "linear-gradient(135deg, #E8C547, #F59E0B)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                      Empower Your Vote.
                    </span>
                  </h1>
                  <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "15px", lineHeight: 1.6, maxWidth: "420px", marginBottom: "20px" }}>
                    Your AI-powered guide to understanding the complete democratic process — from registration to result declaration.
                  </p>
                  <button
                    onClick={() => setActiveTab("chat")}
                    style={{
                      background: "linear-gradient(135deg, #E8C547, #F59E0B)",
                      border: "none",
                      borderRadius: "12px",
                      padding: "12px 24px",
                      fontWeight: 700,
                      fontSize: "14px",
                      cursor: "pointer",
                      color: "#1A1A1A",
                      boxShadow: "0 6px 20px rgba(232,197,71,0.4)",
                    }}
                  >
                    Start Learning with AI →
                  </button>
                </div>
                <div style={{ fontSize: "100px", animation: "floatBall 4s ease-in-out infinite", position: "relative", zIndex: 1 }}>🗳️</div>
              </div>

              {/* Stats */}
              {[
                { icon: "🌍", value: "193", label: "Countries Vote", color: "#4ECDC4" },
                { icon: "👥", value: "970M+", label: "Indian Voters", color: "#E8C547" },
                { icon: "📅", value: "5 Years", label: "Election Cycle", color: "#FF6B6B" },
                { icon: "🤖", value: "AI Guided", label: "Learning", color: "#4F8EF7" },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="grid-card"
                  style={{ ...styles.gridCard(stat.color), cursor: "default" }}
                >
                  <div style={{ fontSize: "32px" }}>{stat.icon}</div>
                  <div style={{ fontSize: "26px", fontWeight: 900, color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: "13px", color: theme.textMuted }}>{stat.label}</div>
                </div>
              ))}

              {/* Topic Cards */}
              <div style={{ gridColumn: "1 / -1" }}>
                <div style={{ ...styles.sectionLabel, marginBottom: "16px" }}>🗂️ EXPLORE TOPICS</div>
              </div>
              {TOPICS.map((topic) => (
                <div
                  key={topic.id}
                  className="grid-card"
                  style={styles.gridCard(topic.color)}
                  onClick={() => askTopic(topic)}
                >
                  <div style={{
                    position: "absolute", top: 0, right: 0, width: "80px", height: "80px",
                    background: `${topic.color}11`, borderRadius: "0 16px 0 80px",
                  }} />
                  <div style={{ fontSize: "28px" }}>{topic.icon}</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: theme.text }}>{topic.label}</div>
                  <div style={{ fontSize: "12px", color: theme.textMuted }}>Ask AI →</div>
                  <div style={{
                    position: "absolute", bottom: "12px", right: "12px",
                    width: "8px", height: "8px", borderRadius: "50%",
                    background: topic.color, opacity: 0.6,
                  }} />
                </div>
              ))}
            </div>
          )}

          {/* CHAT TAB */}
          {activeTab === "chat" && (
            <>
              <div style={styles.chatArea}>
                {/* Quick chips */}
                {messages.length <= 1 && (
                  <div>
                    <div style={{ fontSize: "12px", color: theme.textMuted, marginBottom: "10px", fontWeight: 600, letterSpacing: "0.5px" }}>
                      💡 QUICK QUESTIONS
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      {quickQuestions.map((q, i) => (
                        <div
                          key={i}
                          className="quick-chip"
                          style={styles.quickChip(q.color)}
                          onClick={() => sendMessage(q.text)}
                        >
                          {q.text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg) => (
                  <div key={msg.id} style={styles.msgBubble(msg.role)}>
                    <div style={styles.avatar(msg.role)}>
                      {msg.role === "user" ? "👤" : "🗳️"}
                    </div>
                    <div style={styles.bubble(msg.role)}>
                      <div
                        dangerouslySetInnerHTML={{ __html: `<p>${formatMessage(msg.content)}</p>` }}
                        style={{ fontSize: "14.5px", lineHeight: "1.65" }}
                      />
                    </div>
                  </div>
                ))}

                {loading && (
                  <div style={styles.msgBubble("assistant")}>
                    <div style={styles.avatar("assistant")}>🗳️</div>
                    <div style={{ ...styles.bubble("assistant"), padding: "16px 20px" }}>
                      <div className="loading-dots">
                        <span /><span /><span />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div style={styles.inputArea}>
                <textarea
                  ref={inputRef}
                  style={styles.textInput}
                  placeholder="Ask anything about elections... (Press Enter to send)"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  rows={1}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <button
                  className="send-btn"
                  style={styles.sendBtn}
                  onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}
                >
                  {loading ? "⏳" : "➤"}
                </button>
              </div>
            </>
          )}

          {/* TIMELINE TAB */}
          {activeTab === "timeline" && (
            <div style={styles.timelineContainer}>
              <div style={{
                background: "linear-gradient(135deg, #4F8EF722, #7C3AED22)",
                border: "1px solid #4F8EF733",
                borderRadius: "16px",
                padding: "20px 24px",
                marginBottom: "28px",
              }}>
                <h2 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "6px" }}>📅 Election Timeline</h2>
                <p style={{ color: theme.textMuted, fontSize: "14px" }}>
                  A complete step-by-step visual guide to how elections unfold from announcement to result declaration.
                </p>
              </div>

              {TIMELINE_STEPS.map((step, i) => (
                <div key={i} style={styles.timelineItem(i)}>
                  <div style={styles.timelineLine}>
                    <div style={styles.timelineDot(i)}>
                      <span style={{ fontSize: "20px" }}>{step.icon}</span>
                    </div>
                    {i < TIMELINE_STEPS.length - 1 && (
                      <div style={styles.timelineConnector} />
                    )}
                  </div>
                  <div style={styles.timelineContent}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                      <span style={{ fontSize: "16px", fontWeight: 700 }}>{step.phase}</span>
                      <span style={{
                        background: `${theme.accent}22`,
                        color: theme.accent,
                        fontSize: "11px",
                        fontWeight: 700,
                        padding: "3px 10px",
                        borderRadius: "20px",
                        border: `1px solid ${theme.accent}44`,
                      }}>{step.days}</span>
                    </div>
                    <p style={{ fontSize: "13.5px", color: theme.textMuted, lineHeight: "1.6" }}>{step.desc}</p>
                    {i === TIMELINE_STEPS.length - 1 && (
                      <div style={{ marginTop: "10px", padding: "8px 12px", background: "#4ECDC422", borderRadius: "8px", fontSize: "12px", color: "#4ECDC4", fontWeight: 600 }}>
                        🎉 Democracy has spoken!
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* QUICK GUIDE TAB */}
          {activeTab === "guide" && (
            <div style={{ padding: "24px", overflowY: "auto" }}>
              <div style={{ marginBottom: "24px" }}>
                <h2 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "8px" }}>📖 Quick Reference Guide</h2>
                <p style={{ color: theme.textMuted, fontSize: "14px" }}>Everything you need to know about elections at a glance.</p>
              </div>

              {[
                {
                  title: "🗳️ What is an Election?",
                  color: "#4F8EF7",
                  points: [
                    "A formal process where citizens choose their representatives",
                    "Foundation of democracy and self-governance",
                    "Held at regular intervals (every 5 years in India for general elections)",
                    "Conducted by an independent body — the Election Commission",
                  ],
                },
                {
                  title: "✅ Voter Eligibility",
                  color: "#4ECDC4",
                  points: [
                    "Must be a citizen of India",
                    "Must be 18 years or older on the qualifying date",
                    "Must be ordinarily resident of the constituency",
                    "Name must appear on Electoral Roll (Voter List)",
                  ],
                },
                {
                  title: "📋 Registration Steps",
                  color: "#E8C547",
                  points: [
                    "Visit voters.eci.gov.in or use the Voter Helpline App",
                    "Fill Form 6 for fresh enrollment",
                    "Upload proof of age and address",
                    "Submit and track your application online",
                  ],
                },
                {
                  title: "🏢 Election Commission's Role",
                  color: "#A8E6CF",
                  points: [
                    "Superintendence, direction, and control of elections",
                    "Announces election schedule and Model Code of Conduct",
                    "Ensures free, fair, and transparent elections",
                    "Deploys security forces and election observers",
                  ],
                },
                {
                  title: "🗳️ Voting Process",
                  color: "#FF6B6B",
                  points: [
                    "Visit your assigned polling booth with Voter ID",
                    "Biometric/photo verification by presiding officer",
                    "Cast your vote on EVM (Electronic Voting Machine)",
                    "Get VVPAT slip to verify your vote",
                    "Ink mark applied on left index finger",
                  ],
                },
                {
                  title: "🤝 Voter Rights",
                  color: "#C3B1E1",
                  points: [
                    "Right to vote in free and fair elections",
                    "Right to vote for candidate of your choice",
                    "Right to vote for NOTA if unsatisfied",
                    "Right to a secret ballot",
                    "Right to receive assistance if disabled",
                  ],
                },
              ].map((section, i) => (
                <div key={i} style={{
                  background: theme.surface,
                  border: `1px solid ${theme.border}`,
                  borderRadius: "16px",
                  padding: "20px 24px",
                  marginBottom: "16px",
                  borderLeft: `4px solid ${section.color}`,
                }}>
                  <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "12px", color: section.color }}>
                    {section.title}
                  </h3>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {section.points.map((point, j) => (
                      <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "14px", color: theme.text }}>
                        <span style={{ color: section.color, fontSize: "16px", flexShrink: 0, marginTop: "1px" }}>›</span>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => { askTopic(TOPICS[i] || TOPICS[0]); setActiveTab("chat"); }}
                    style={{
                      marginTop: "14px",
                      background: `${section.color}18`,
                      border: `1px solid ${section.color}44`,
                      borderRadius: "10px",
                      padding: "7px 14px",
                      fontSize: "12px",
                      fontWeight: 700,
                      color: section.color,
                      cursor: "pointer",
                    }}
                  >
                    Ask AI for more details →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}