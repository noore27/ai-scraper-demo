import Head from "next/head";

export default function About() {
  return (
    <>
      <Head>
        <title>About Us | AI Tool Hub - Discover the Best New AI Tools in One Place</title>
        <meta
          name="description"
          content="Discover the latest AI tools for work and daily life. Our mission: make it easy to find, compare, and start using artificial intelligence apps that boost your productivity and creativity."
        />
      </Head>
      <div style={{
        maxWidth: 800,
        margin: "0 auto",
        padding: "40px 20px 60px 20px",
        color: "#1a202c"
      }}>
        <h1 style={{
          fontSize: "2.2rem",
          fontWeight: "bold",
          marginBottom: 12,
          letterSpacing: "-1px"
        }}>
          About AI Tool Hub
        </h1>
        <p style={{ fontSize: "1.15rem", lineHeight: 1.7, marginBottom: 18 }}>
          <b>AI Tool Hub</b> is your go-to destination to discover, compare, and start using the latest artificial intelligence tools and apps—all in one place.
          Our platform was built to help people from every background—entrepreneurs, students, teams, businesses, and curious individuals—keep up with the rapidly evolving world of AI.
        </p>

        <h2 style={{ fontSize: "1.33rem", fontWeight: 600, marginTop: 32, marginBottom: 10 }}>
          Why Choose AI Tool Hub?
        </h2>
        <ul style={{ fontSize: "1.08rem", lineHeight: 1.7, marginLeft: 18, marginBottom: 18 }}>
          <li>
            <b>All the Best New AI Tools in One Place:</b> Stop wasting time searching endless websites. Find <b>the latest and greatest AI tools</b> for business, productivity, design, content creation, marketing, automation, code, communication, education, and more.
          </li>
          <li>
            <b>Always Up-to-Date:</b> Our directory is updated daily, so you always have access to the newest, most innovative AI applications as soon as they’re released.
          </li>
          <li>
            <b>For Work and Daily Life:</b> Discover AI tools that make your workflow smoother, automate boring tasks, help you create, learn, analyze data, boost creativity, and save hours every week.
          </li>
          <li>
            <b>Unbiased, Independent, and Honest:</b> We are not owned by any vendor or tool. Our only priority is helping you find what fits your needs—fast and with confidence.
          </li>
        </ul>

        <h2 style={{ fontSize: "1.33rem", fontWeight: 600, marginTop: 32, marginBottom: 10 }}>
          Our Mission
        </h2>
        <p style={{ fontSize: "1.07rem", lineHeight: 1.7, marginBottom: 16 }}>
          The AI revolution is moving faster than ever. New artificial intelligence tools and apps are launched every week, offering smarter, easier, and more creative ways to work and live. 
          <br /><br />
          Our mission is simple: <b>Empower everyone to harness the power of AI.</b> Whether you’re an entrepreneur looking to automate your business, a student seeking better study tools, a marketer wanting to supercharge your content, or just someone curious about the future—AI Tool Hub is here to help you stay ahead.
        </p>

        <h2 style={{ fontSize: "1.33rem", fontWeight: 600, marginTop: 32, marginBottom: 10 }}>
          What Makes Us Different?
        </h2>
        <ul style={{ fontSize: "1.08rem", lineHeight: 1.7, marginLeft: 18, marginBottom: 16 }}>
          <li>
            <b>Expertly Curated:</b> Every AI tool is hand-picked and reviewed by our team. We focus on tools that are <b>practical, innovative, and genuinely helpful</b>.
          </li>
          <li>
            <b>Clear Categories & Fast Search:</b> Instantly filter tools by use-case, price, or access type. Quickly find exactly what you need—no fluff, no distractions.
          </li>
          <li>
            <b>Real-World Use Cases:</b> Each listing includes a clear introduction, pricing, and what makes the tool unique—so you can make the right choice, fast.
          </li>
          <li>
            <b>Community-Driven:</b> Our users help us improve by suggesting tools, submitting feedback, and sharing their experiences. <b>We grow together.</b>
          </li>
        </ul>

        <h2 style={{ fontSize: "1.33rem", fontWeight: 600, marginTop: 32, marginBottom: 10 }}>
          Trust and Transparency
        </h2>
        <p style={{ fontSize: "1.07rem", lineHeight: 1.7, marginBottom: 18 }}>
          <b>Your trust matters.</b> We never promote tools for money, and we do not show annoying ads or pop-ups. Every review is unbiased and focused on how the tool can help you.  
          <br /><br />
          <b>Data privacy</b> is important to us—we do not track your personal data or sell your information.
        </p>

        <h2 style={{ fontSize: "1.33rem", fontWeight: 600, marginTop: 32, marginBottom: 10 }}>
          Start Exploring Today
        </h2>
        <p style={{ fontSize: "1.09rem", lineHeight: 1.7, marginBottom: 0 }}>
          Ready to discover what AI can do for you? Start browsing our ever-growing collection of AI tools, apps, and platforms. Whether you need an AI writing assistant, an image or video generator, a chatbot, marketing automation, data analysis, code help, or creative tools—you’ll find it here, ready to try.
          <br /><br />
          <b>AI Tool Hub is your partner in the future of work and life.</b> 
          <br />
          New tools. New opportunities. All in one place.
        </p>
      </div>
    </>
  );
}
