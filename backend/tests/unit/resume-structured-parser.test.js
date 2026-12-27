const { structuredResumeParse } = require("../../src/modules/students/services/resume-structured-parser.service");

// Text exactly as pdf-parse extracts it from a one-page resume with an
// un-headed summary, "Label: a, b" skills, "Title | Tagline" projects and
// "Institution - Degree" education lines.
const PDF_RESUME = `ARJUN MEHTA
Mumbai, India | +91-9123456780 | arjun.mehta@example.com | linkedin.com/in/arjun-mehta-0000000 | github.com/arjunmehta-demo
Information Technology undergraduate with software development internship experience and hands-on work building full-stack
and AI-powered applications. Strong foundation in Python, JavaScript, Data Structures & Algorithms, DBMS, and problem-
solving, with project experience using React.js, Node.js, REST APIs, MySQL, YOLO, BLIP vision-language models, and
Scikit-learn.
TECHNICAL SKILLS
Languages: Python, SQL, HTML, CSS, JavaScript
Core CS: Data Structures & Algorithms (DSA), Database Management Systems (DBMS)
AI / ML & Data: NumPy, Pandas, Matplotlib, Scikit-learn, XGBoost, YOLO, BLIP Vision-Language Models
Web & Databases: React.js, Node.js, REST APIs, MySQL
Developer & AI Tools: Git, GitHub, ChatGPT, Claude Code, Cursor
Productivity & Design: Microsoft Word, Microsoft Excel, Microsoft PowerPoint, Canva
EXPERIENCE
Software Developer Intern - Five Online Web Solutions Apr 2026 - Jun 2026
• Collaborated with developers to implement client requirements across frontend and backend modules.
• Built responsive user interfaces and integrated frontend components with backend APIs.
• Debugged and resolved frontend and backend issues, improving application stability and user experience.
PROJECTS
Smart Device AI | Computer Vision & Multimodal AI
• Built a full-stack AI platform for electronic device detection, condition and damage assessment, resale price prediction, and
intelligent recommendations.
• Integrated YOLO object detection, BLIP vision-language models, and machine learning into a unified end-to-end analysis
pipeline.
InternAI | AI-Powered Internship Platform
• Developed a full-stack platform for automated resume screening, skill-gap analysis, candidate shortlisting, interview
scheduling, and personalized course recommendations.
• Created dedicated workflows and dashboards for students, recruiters, and administrators.
DataMine Simulator | Interactive Data Mining Platform
• Developed a web-based simulator to demonstrate clustering, classification, regression, and association-rule mining
through real-time visualizations.
• Improved algorithm interpretability by connecting model outputs with interactive, dataset-driven visual analysis.
EDUCATION
Vidyalankar Institute of Technology, Mumbai - B.E., Computer Engineering Expected 2027
CGPA: 8.975/10
Pace Junior Science College - Higher Secondary (12th) 2021 - 2023
Sane Guruji English Medium School - Secondary (10th) Till 2021`;

// Same resume as DOCX text: no bullet glyphs, em dashes, tab-separated dates,
// "Information Technology" branch, explicit SUMMARY/SKILLS headings.
const DOCX_RESUME = `ARJUN MEHTA
arjun.mehta@example.com | +91-9123456780 | Mumbai, India | linkedin.com/in/arjun-mehta-0000000 | github.com/arjunmehta-demo
SUMMARY
Information Technology undergraduate with software development internship experience and hands-on work across full-stack
applications and AI/ML. Strong foundation in Python, Data Structures & Algorithms, DBMS, and problem-solving, with project
experience using REST APIs, React.js, Node.js, MySQL, and Scikit-learn.
SKILLS
Languages: Python, SQL, JavaScript, HTML, CSS
Core CS: Data Structures & Algorithms (DSA), Database Management Systems (DBMS)
Developer & AI Tools: Git, GitHub, ChatGPT, Claude Code, Cursor
EXPERIENCE
Software Developer Intern — Five Online Web Solutions\tApril 2026 – June 2026
Collaborated with developers to implement client requirements across frontend and backend modules.
Built and refined responsive user interfaces and integrated frontend components with backend APIs.
PROJECTS
InternAI | AI-Powered Internship Platform
Developed a full-stack platform for automated resume screening, skill-gap analysis, candidate shortlisting, interview
scheduling, and personalized course recommendations.
Created dedicated workflows and dashboards for students, recruiters, and administrators.
Smart Device AI | Computer Vision & Multimodal AI
Built a full-stack AI platform for electronic device detection, condition and damage assessment, resale price prediction, and
intelligent recommendations.
EDUCATION
Vidyalankar Institute of Technology, Mumbai — B.E., Information Technology Expected May 2027
CGPA: 8.975/10
Pace Junior Science College — Higher Secondary (12th) 2021 - 2023
Sane Guruji English Medium School — Secondary (10th) till 2021`;

// Plain layout (no label prefixes, comma-separated education) -- guards the
// older behaviour the rewrite must keep.
const CLASSIC_RESUME = `Jane Doe
jane.doe@email.com | +91 9876543210 | linkedin.com/in/janedoe | github.com/janedoe

PROFESSIONAL SUMMARY
Computer Science student with strong full-stack development experience building scalable web applications.

TECHNICAL SKILLS
JavaScript, TypeScript, React, Next.js, Node.js, Express, MongoDB, SQL, Git, Docker, Python, Machine Learning

PROJECTS
E-Commerce Platform
Built a full-stack store with React, Node.js, MongoDB. Implemented authentication and payment flow.
Tech Stack: React, Node.js, MongoDB, Stripe
GitHub: github.com/janedoe/ecommerce

EDUCATION
B.Tech Computer Science, ABC University, 2022 - 2026, CGPA: 8.5

EXPERIENCE
Software Intern at TechCorp (2025)
Developed REST APIs and improved response time by 30%.

CERTIFICATIONS
AWS Cloud Practitioner - Amazon Web Services - 2025

ACHIEVEMENTS
Winner - Smart India Hackathon 2025`;

describe("structuredResumeParse", () => {
  describe.each([
    ["PDF layout", PDF_RESUME, "Computer Engineering"],
    ["DOCX layout", DOCX_RESUME, "Information Technology"]
  ])("%s", (_label, text, branch) => {
    const parsed = structuredResumeParse(text);

    test("contact details are exact", () => {
      expect(parsed.fullName).toBe("Arjun Mehta");
      expect(parsed.email).toBe("arjun.mehta@example.com");
      // Signup stores 10 digits, so the +91 country code must not be glued on.
      expect(parsed.mobile).toBe("9123456780");
      expect(parsed.location).toBe("Mumbai, India");
      expect(parsed.links).toEqual(["https://linkedin.com/in/arjun-mehta-0000000", "https://github.com/arjunmehta-demo"]);
    });

    test("summary is the whole paragraph, with wrapped hyphens rejoined", () => {
      expect(parsed.summary).toMatch(/^Information Technology undergraduate/);
      expect(parsed.summary).toMatch(/problem-solving/);
      expect(parsed.summary).toMatch(/Scikit-learn\.$/);
    });

    test("the contact line is never a project", () => {
      for (const project of parsed.projects) {
        expect(project.title).not.toMatch(/@|\+91|github\.com|Mumbai/);
      }
    });

    test("projects are split on 'Title | Tagline' and keep bullets on separate lines", () => {
      const internai = parsed.projects.find((p) => p.title === "InternAI");
      expect(internai).toBeDefined();
      expect(internai.tagline).toBe("AI-Powered Internship Platform");
      expect(internai.description.split("\n")).toEqual([
        "Developed a full-stack platform for automated resume screening, skill-gap analysis, candidate shortlisting, interview scheduling, and personalized course recommendations.",
        "Created dedicated workflows and dashboards for students, recruiters, and administrators."
      ]);
      const device = parsed.projects.find((p) => p.title === "Smart Device AI");
      expect(device.tagline).toBe("Computer Vision & Multimodal AI");
    });

    test("a project title containing 'Internship' does not swallow the sections after it", () => {
      expect(parsed.projects.length).toBeGreaterThanOrEqual(2);
      expect(parsed.experience).toHaveLength(1);
    });

    test("experience splits role, company and month-year range", () => {
      expect(parsed.experience[0].role).toBe("Software Developer Intern");
      expect(parsed.experience[0].company).toBe("Five Online Web Solutions");
      expect(parsed.experience[0].duration).toMatch(/^(Apr|April) 2026 - (Jun|June) 2026$/);
      expect(parsed.experience[0].description.split("\n")).toHaveLength(parsed.experience[0].description.split("\n").length);
      expect(parsed.experience[0].description).toMatch(/^Collaborated with developers/);
    });

    test("education yields three entries with institution, degree, branch, grade and years", () => {
      expect(parsed.education).toHaveLength(3);
      const [college, hsc, ssc] = parsed.education;
      expect(college).toMatchObject({ institution: "Vidyalankar Institute of Technology, Mumbai", degree: "B.E.", branch, grade: "8.975", endYear: "2027", startYear: "" });
      expect(hsc).toMatchObject({ institution: "Pace Junior Science College", degree: "Higher Secondary (12th)", startYear: "2021", endYear: "2023" });
      expect(ssc).toMatchObject({ institution: "Sane Guruji English Medium School", degree: "Secondary (10th)", endYear: "2021" });
    });

    test("every listed skill is kept with correct casing", () => {
      expect(parsed.skills).toEqual(
        expect.arrayContaining(["Python", "SQL", "HTML", "CSS", "JavaScript", "DSA", "DBMS", "MySQL", "React", "Node.js", "Scikit-learn", "GitHub", "ChatGPT", "Claude Code", "Cursor"])
      );
      expect(parsed.skills).not.toEqual(expect.arrayContaining(["Mysql", "Javascript", "Github"]));
    });

    test("programming languages are skills, not spoken languages", () => {
      expect(parsed.languages).toEqual([]);
      expect(parsed.skillCategories["programming languages"]).toEqual(expect.arrayContaining(["Python", "JavaScript"]));
      expect(parsed.skillCategories["core cs"]).toEqual(["DBMS", "DSA"]);
    });
  });

  test("PDF layout keeps the full tool lists the resume names", () => {
    const parsed = structuredResumeParse(PDF_RESUME);
    expect(parsed.skills).toEqual(
      expect.arrayContaining(["NumPy", "Pandas", "Matplotlib", "XGBoost", "YOLO", "BLIP", "Microsoft Word", "Microsoft Excel", "Microsoft PowerPoint", "Canva"])
    );
    expect(parsed.skillCategories["ai / ml"]).toEqual(expect.arrayContaining(["NumPy", "Pandas", "YOLO", "BLIP"]));
    expect(parsed.skillCategories["tools & platforms"]).toEqual(expect.arrayContaining(["Microsoft Word", "ChatGPT", "Cursor"]));
    expect(parsed.skillCategories.design).toEqual(["Canva"]);
    expect(parsed.projects.map((p) => p.title)).toEqual(["Smart Device AI", "InternAI", "DataMine Simulator"]);
    expect(parsed.projects[0].techStack).toEqual(expect.arrayContaining(["YOLO", "BLIP"]));
  });

  test("classic layout still parses", () => {
    const parsed = structuredResumeParse(CLASSIC_RESUME);
    expect(parsed.fullName).toBe("Jane Doe");
    expect(parsed.mobile).toBe("9876543210");
    expect(parsed.summary).toMatch(/^Computer Science student/);
    expect(parsed.skills).toEqual(expect.arrayContaining(["JavaScript", "TypeScript", "React", "Express.js", "MongoDB", "Docker"]));

    expect(parsed.projects).toHaveLength(1);
    expect(parsed.projects[0].title).toBe("E-Commerce Platform");
    expect(parsed.projects[0].techStack).toEqual(expect.arrayContaining(["React", "Node.js", "MongoDB", "Stripe"]));
    expect(parsed.projects[0].githubLink).toBe("https://github.com/janedoe/ecommerce");

    expect(parsed.education[0]).toMatchObject({ institution: "ABC University", degree: "B.Tech", branch: "Computer Science", grade: "8.5", startYear: "2022", endYear: "2026" });
    expect(parsed.experience[0]).toMatchObject({ role: "Software Intern", company: "TechCorp", duration: "2025" });
    expect(parsed.achievements).toEqual(["Winner - Smart India Hackathon 2025"]);
  });

  test("a bare 'be' or 'me' in prose is not read as a degree", () => {
    const parsed = structuredResumeParse("Sam Lee\nsam@x.com | +1 415 555 2671\n\nEXPERIENCE\nIntern at Acme (2024)\nTo be honest, the tasks let me grow quickly.\n");
    expect(parsed.education).toEqual([]);
  });
});
