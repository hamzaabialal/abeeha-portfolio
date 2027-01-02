/*
 * Abeeha Aamir — Developer Portfolio content
 * ------------------------------------------------------------------
 * This is the ONE place to edit the site's text, images and colours.
 *
 * "text":   original template text  ->  your text
 *           (left side must stay exactly as it is; only edit the right side)
 * "images": original Framer image id ->  local image path
 * "alts":   original Framer image id ->  descriptive alt text (SEO/accessibility)
 * "links":  CSS selector -> page to open on click (for template elements
 *           that were not links, e.g. "View all projects")
 *           "anchor" adds a real <a> (with that text for screen readers) over
 *           the element, so search engines can follow it too
 * "headings": elements announced as level 2 / 3 headings, by layer name or
 *           ".class" (the template draws its section titles as plain text)
 * "priorityImages": the big photo at the top of each page; it loads first,
 *           every other image loads when it is scrolled near
 * "scopedText": replace the text inside ONE element only (when the same
 *           template word is used elsewhere, e.g. "Web Design")
 * "skillsExtra": skill bars added after the template's five on the About
 *           page (name + level in %); the first five come from "text" /
 *           "scopedText", their bar lengths from portfolio-overrides.css
 * "teaching": the "Course Instructor" section on the About page;
 *           "html" is placed right after the element with class "after"
 * "toolLogos": logo shown on each of the six About "Tools" cards, in order
 * "colors": original template colour ->  ash grey colour
 * "colorOverrides": exact colour string -> replacement (used to raise faint
 *           text to WCAG AA contrast; applied before "colors")
 * "pages":  <title> and meta description for each page; "h1Suffix" is extra
 *          text for search engines and screen readers, added inside the big
 *          page heading but not shown (e.g. "PORTFOLIO — Abeeha Aamir, ...").
 *          Structured data and share-preview settings: tools/seo.json.
 *
 * After editing, run:   python tools/build.py
 * (this rewrites index/about/services/contact.html from framer-source/).
 * The site also applies this file at runtime, so the Framer script cannot
 * switch content back to the template.
 *
 * Anything marked "20XX", "XX", "Client Name", "Project One" etc. is a
 * PLACEHOLDER — replace it with your real details.
 * This file must stay valid JSON between the first "{" and the last "}".
 */
window.PORTFOLIO_CONTENT = {
  "text": {
    "Creative": "Developer",
    "Joanne Alexander": "Abeeha Aamir",
    "Download CV": "View CV",
    "Creative Strategist": "Software Developer",
    "Joanne.": "Abeeha.",
    "Joanne": "Abeeha",
    "JOANNE": "Abeeha",
    "ALEXANDER": "Aamir",

    "I am a creative strategist and product designer with 6+ years of experience helping brands turn ideas into clear, beautiful and useful digital experiences. I blend research, strategy and visual craft to design products people love to use.": "I am an AI automation and full stack developer who enjoys turning ideas into clean, reliable and user-friendly digital products. I care about readable code, responsive interfaces and thoughtful problem-solving, and I am always learning new tools to build things people love to use.",
    "• Product Design": "•  Frontend Development",
    "• Branding & Visual Identity": "•  Backend Development & APIs",
    "• Design Systems": "•  Responsive Web Design",
    "• User Research": "•  Databases & Version Control",

    "EXPERIENCES": "EXPERIENCE",
    "I create engaging digital experiences that combine usability, creativity, and business goals.": "I build custom web applications and AI-powered automations that cut manual work and help businesses run smoothly.",
    "500+ Digital Screens Designed": "AI Automation Developer",
    "Multiple Industries Served": "Full Stack Developer",
    "Startups to Enterprise Clients": "Custom CRM & Client Portal Development",
    "End-to-End Product Design Experience": "AI Transcription & Workflow Automation",
    "User-Centered Design Approach": "Third-Party Integrations & Dashboards",

    "2021 – 2025": "2026 – Ongoing",
    "Bachelor of Information Systems": "BS Computer Science",
    "Focused on human-computer interaction, research methods and product thinking.": "The Islamia University of Bahawalpur",
    "2023": "2024 – 2026",
    "UX Design Professional Certificate": "Intermediate",
    "Intensive program covering user research, wireframing, prototyping and usability testing.": "Army Public College Bahawalpur",
    "2021": "2022 – 2024",
    "Senior High School Diploma": "Matriculation",
    "Graduated with honors with a focus on visual arts and communication.": "Rangers Public School Bahawalpur",

    "Sample": "Selected",
    "A selection of recent work across product design, branding and digital experiences — from early research to the final pixel.": "Custom CRMs, client portals and AI automations built to solve real business problems — from first idea to production.",
    "Lumen Studio — Brand Identity": "Hostyo – Custom CRM & Owner Portal",
    "A complete visual identity for an independent design studio: logo system, color palette, typography and stationery that feel warm, crafted and confident.": "A custom property management portal and AI-powered CRM that streamlines owner management, sales operations, bookings, and business workflows.",
    "Branding": "View Project →",
    "Visual Identity": "CRM",
    "Print": "AI Automation",
    "Bloom Skin — Packaging & E-commerce": "BrioForm – The Athlete Standard",
    "Soft, modern packaging and an online store for a clean skincare brand. The design system scales from product labels to a conversion-focused shopping experience.": "A coach-led athlete development platform combining structured 12-week training programs, digital workbooks, progress tracking, and real-time coaching into one connected experience.",
    "Packaging": "View Project →",
    "E-commerce": "React",
    "UI Design": "Supabase",
    "Terra Home — Website Redesign": "MAÎTR-ISO – Workforce Management Web & Mobile App",
    "An earthy, editorial website for a ceramics and home-goods brand, built around large imagery, calm typography and a simple path to purchase.": "A bilingual workforce management platform designed for construction companies in Quebec, Canada, featuring GPS-based attendance, job site management, employee scheduling, compliance tracking, and mobile applications.",
    "Art Direction": "GPS Attendance",
    "UX": "Mobile Apps",

    "Sarah Mitchell": "Client Name",
    "Founder, Lumen Studio": "Role, Company",
    "“Joanne turned a messy brief into a clear, beautiful brand. Every detail felt intentional.”": "“Placeholder testimonial — replace with real feedback from a client, teammate or mentor.”",
    "Michael Chen": "Client Name",
    "Product Lead, Northwind": "Role, Company",
    "“Thoughtful, fast and incredibly organized. Our new app flows are easier for everyone.”": "“Placeholder testimonial — add a short quote about working with Abeeha here.”",
    "David Wilson": "Client Name",
    "CEO, Terra Home": "Role, Company",
    "“Our redesigned website doubled online sales in three months. Highly recommended.”": "“Placeholder testimonial — keep it short, specific and genuine.”",
    "Sophia Lee": "Client Name",
    "Marketing Director, Bloom": "Role, Company",
    "“A true creative partner. She understands both the business and the people using it.”": "“Placeholder testimonial — replace or remove once you have real feedback.”",

    "Let's create something meaningful together.": "Let's Create, Automate & Innovate Together.",
    "hello@joannealexander.com": "abeehaaamirr@gmail.com",
    "+123-456-7890": "+92 329 8891430",
    "Mon – Fri, 9am – 6pm": "Mon – Sat, 10am – 10pm",
    "Mon – Fri · 9am – 6pm": "Mon – Sat · 10am – 10pm",
    "Creative strategist & product designer crafting meaningful digital experiences.": "Building powerful web experiences and intelligent AI-driven solutions.",
    "© 2026 Joanne Alexander. All rights reserved.": "© 2026 Abeeha Aamir. All rights reserved.",

    "A creative strategist and product designer who believes good design is equal parts empathy, clarity and a little bit of magic.": "A developer who believes great software is equal parts clean code, clear thinking and a little bit of curiosity.",
    "I grew up between sketchbooks and screens, always curious about why some things just feel right. That curiosity became a career helping brands and products speak clearly to the people they serve.": "I’ve always been curious about what happens behind the screen — how ideas turn into interactive experiences and how technology can make everyday tasks easier. That curiosity led me into full-stack development, where I discovered my passion for building websites and applications that are both functional and user-friendly.",
    "Today I partner with founders, startups and established teams to shape brands, websites and digital products — blending research, strategy and craft into work that is beautiful and genuinely useful.": "As I grew as a developer, I became equally fascinated by AI and automation. Today, I combine clean code, creative problem-solving and intelligent automation to build digital solutions that work smarter, run smoothly and create real value.",
    "6+": "2+",
    "Years of experience": "Years of experience",
    "Designing brands and digital products.": "Learning and building for the web.",
    "120+": "15+",
    "Projects delivered": "Projects completed",
    "From startups to global companies.": "Personal, academic and client work.",
    "45+": "30+",
    "Happy clients": "Technologies",
    "Across 12 countries and counting.": "Languages, frameworks and tools.",
    "12": "10+",
    "Design awards": "Certifications",
    "Recognized for craft and impact.": "Courses and certifications completed.",
    "The craft behind the work — the skills I sharpen every day and the tools I use to bring ideas to life.": "Combining AI-powered automation, intelligent workflows, and modern web technologies to build smarter solutions that simplify business processes and drive growth.",
    "UI / UX Design": "AI Automation",
    "Brand Identity": "Backend Development",
    "Prototyping": "Make.com Automation",
    "User Research": "AI Agents Development",
    "Framer Development": "API Integration",
    "Figma": "n8n",
    "Interface design": "Workflow Automation",
    "Framer": "Make.com",
    "Websites": "Visual Automation",
    "Adobe CC": "Zapier",
    "Visual design": "App Integration",
    "Notion": "OpenAI",
    "Documentation": "AI Solutions",
    "Miro": "Postman",
    "Workshops": "API Testing",
    "Maze": "GitHub",
    "User testing": "Version Control",
    "2024 — Now": "2026 — Now",
    "Lead Product Designer": "AI Automation Developer",
    "Northwind Studio": "Company / Organization",
    "Leading design for SaaS clients and mentoring a team of four designers.": "Building intelligent AI-powered workflows, chatbots and automated systems to streamline business operations, reduce manual tasks and improve efficiency.",
    "2021 — 2024": "2025 — 2026",
    "Senior UX Designer": "Full Stack Developer",
    "Bloom Digital": "Company / Organization",
    "Designed e-commerce experiences and a multi-brand design system.": "Developing responsive web applications, interactive dashboards and scalable backend systems with a focus on performance, functionality and user experience.",
    "2019 — 2021": "2024 — 2025",
    "Brand Designer": "Internship / Freelance",
    "Lumen Studio": "Company / Organization",
    "Created identities, packaging and campaigns for lifestyle brands.": "Working on real-world projects, developing practical solutions and gaining hands-on experience in web development, problem-solving and automation.",
    "2018 — 2019": "2022 — 2024",
    "Design Intern": "Started Coding",
    "Terra Agency": "University / Self-taught",
    "Supported research, wireframes and visual design for web projects.": "Began exploring programming and web technologies, learning the fundamentals of coding and developing a passion for turning creative ideas into functional digital experiences.",

    "Strategy, design and digital craft for brands that want to stand out — from first idea to final pixel.": "Web development, thoughtful interfaces and AI automation for products that need to work well — from first idea to final deploy.",
    "Six ways I can help your brand look sharper, work better and connect with the people it serves.": "Turning ideas into smart digital solutions — with code and AI.",
    "Product Design": "Frontend Development",
    "End-to-end design for web and mobile products, from user flows and wireframes to polished, testable interfaces.": "Building modern, responsive and user-friendly interfaces that deliver seamless experiences across all devices.",
    "Logos, color, typography and guidelines that give your brand a clear, memorable and consistent voice.": "Developing powerful, secure and scalable backend systems to keep your applications running smoothly.",
    "Design Systems": "Full-Stack Web Applications",
    "Scalable component libraries and documentation that keep product teams fast and consistent.": "Creating complete web applications with seamless functionality, smart architecture and polished user experiences.",
    "UX Research": "API Integration",
    "Interviews, usability tests and insights that turn assumptions into confident design decisions.": "Connecting your applications with third-party tools, services and APIs for smooth data exchange and automation.",
    "Web Design": "Website Development",
    "Editorial, conversion-focused websites built in Framer and ready to grow with your business.": "Designing and developing fast, modern and responsive websites tailored to your brand and business goals.",
    "Creative Strategy": "Maintenance & Optimization",
    "Positioning, messaging and creative direction that connect business goals with real people.": "Keeping your website secure, updated and performing at its best through continuous improvements and support.",
    "A simple, transparent process that keeps you involved at every step — no surprises, just steady progress.": "Every great solution starts with an idea. I bring it to life through clean code, smart technology and intelligent automation.",
    "Discover": "Analyze",
    "We start with a call to understand your goals, audience, timeline and constraints.": "I understand your vision, business goals and challenges to identify the right digital solutions.",
    "Define": "Engineer",
    "I turn research into a clear strategy, scope and roadmap we both agree on.": "I design and develop scalable web applications with seamless frontend, backend and database integration.",
    "Design": "Automate",
    "Concepts, iterations and prototypes, refined together with your feedback.": "I connect AI, intelligent agents and smart workflows to eliminate repetitive tasks and simplify operations.",
    "Deliver": "Launch",
    "Final files, developer handoff and launch support so everything goes smoothly.": "I test, deploy and refine every solution to ensure smooth performance, reliability and room to grow.",
    "$1,800": "$XXX",
    "For small brands and founders who need a strong first impression.": "For small businesses and founders who need a strong online presence.",
    "✓ Logo or landing page": "✓  Landing page or small website",
    "✓ Delivery in 2–3 weeks": "✓  Timeline agreed upfront",
    "$4,200": "$X,XXX",
    "For growing teams ready for a complete website or product sprint.": "For growing teams ready for a complete website or web application.",
    "✓ Website or product sprint": "✓  Full website or web app",
    "✓ Design system starter": "✓  Admin dashboard / CMS",
    "✓ Delivery in 4–6 weeks": "✓  Regular progress updates",
    "$7,500+": "$X,XXX+",
    "For ambitious launches, full rebrands and long-term partnerships.": "For complex products, custom platforms and long-term partnerships.",
    "✓ Full product or rebrand": "✓  Custom full-stack product",
    "✓ Research & usability testing": "✓  Testing & documentation",
    "Most projects take 2–6 weeks depending on scope. You get a clear timeline before we start.": "Timelines depend on scope. You get a clear estimate before we start.",
    "Yes — I work remotely with teams around the world and adapt to your time zone.": "Yes — I can work remotely and adapt to your time zone.",
    "A short brief, your goals and any existing brand assets. I will guide you through the rest.": "A short brief, your goals and any existing designs or code. I will guide you through the rest.",
    "Can you build the website too?": "Can you also design the UI?",
    "Absolutely. I design and build responsive websites in Framer, ready to publish.": "Yes — I can create clean, simple interfaces or work from your existing designs.",
    "50% to book your spot and 50% on delivery. Larger projects can be split into milestones.": "Payment terms are agreed before the project starts. Larger projects can be split into milestones.",

    "Design System": "Full-Stack Web App",
    "STUDIO": "LOCATION",
    "Rua das Flores 28, Lisbon": "Bahawalpur, Pakistan",
    "Instagram": "GitHub",
    "Dribbble": "LeetCode",
    "Behance": "Stack Overflow",
    "A clear proposal with scope and price. Once approved, we start creating.": "A clear proposal with scope and price. Once approved, we start building.",
    "Visit the": "My",
    "Coffee is always on. Drop by for a chat about your next project — just let me know you’re coming.": "I worked at Techticks in Bahawalpur as a Full Stack & AI Automation Developer — building web apps, custom CRMs and smart automated workflows.",
    "Rua das Flores 28, 1200-195 Lisbon, Portugal": "Bahawalpur, Pakistan"
  },

  "images": {
    "1LpIZ0HXEmk9oVakTx3w7f1JB4": "assets/images/how-i-work-desk.webp",
    "eQUTXQ8rByuwp6lukPpwibpYYg0": "assets/images/techticks-office.webp",
    "qwDvSo0wyH4CBjsPBRbzgFhz9fw": "assets/images/abeeha-portrait.webp",
    "VdvtmjCwdrHBZJznP2uG4jNrQY": "assets/images/abeeha-portrait.webp",
    "PlSkVTwt0uDXQstLN3IOgouTnLc": "assets/images/abeeha-portrait-medium-mirror.webp",
    "ueYuyiIR1alUgWmBw0wNWmXQxc": "assets/images/abeeha-portrait-close.webp",
    "hRcGOXDVXdxEFz8STNm7hJuMo": "assets/images/abeeha-portrait-close-mirror.webp",
    "Zj3ww30Vd98FyOg59ushro8eI": "assets/images/abeeha-portrait-mirror.webp",
    "UehLGUWCfpPB30pYDFQJdfEcVQU": "assets/images/abeeha-portrait-close.webp",
    "1N4dQyPfSDSTtXwyuwMLiL3paQ": "assets/images/abeeha-portrait-medium-mirror.webp",
    "ee5a8VlAumEXYx1v5IHKEHlakU": "assets/images/abeeha-portrait-close-mirror.webp",
    "9z652MG2hXI4KzHMNgZD7MW74L0": "assets/images/abeeha-portrait-mirror.webp",
    "6VpdKCB62meIuEpzD9sJfmeFGA": "assets/images/abeeha-bw-close.webp",
    "Xc0tjYQZes2PBNvj3inOzDz4C8": "assets/images/abeeha-studio-landscape-close.webp",
    "UBNd5jlUG1wEmylSJ7wznbFW7g": "assets/images/abeeha-studio-landscape-mirror.webp",
    "mbeZK7UZB9pgPhcv23zBzRfD5Q": "assets/images/abeeha-studio-landscape.webp",
    "lBLed6OE6HLaGxjfY94L5fw3o": "assets/images/abeeha-studio-portrait-close.webp",
    "lIcwejW3yqSSyK2KSRWlGPlCA": "assets/images/favicon.png",
    "CQDa03bLnPipJjzynmItyX0Tfc": "assets/images/abeeha-photo.webp",

    "WBNEBM5pnUK5j0UsSN7OyK3qg": "assets/images/projects/hostyo/hostyo-owner-portal-dashboard.webp",
    "WYaxc1xQmwcIs4SmVoxC27Lfhw": "assets/images/projects/hostyo/hostyo-owner-portal-dashboard.webp",
    "oxWt8xDcGexKHzKIkEyNWeSMFR0": "assets/images/projects/hostyo/hostyo-crm-admin-dashboard.webp",
    "H1lDnzxdlanaUHMcxUxPg3I9RYM": "assets/images/projects/hostyo/hostyo-crm-admin-dashboard.webp",

    "YajIbdFl3PJfXJWnFnAR3Eo4qI": "assets/images/projects/hostyo/hostyo-owner-portal-dashboard.webp",
    "WiWivfOVfUekva1VoE1essROM": "assets/images/projects/hostyo/hostyo-crm-admin-dashboard.webp",

    "v4KobKxlEKdfmj1uBq3WpgmNYo": "assets/images/projects/brioform/brioform-admin-operations-dashboard.webp",
    "Zlhl9AIHGhqRKfeZAJXWYCClLA": "assets/images/projects/brioform/brioform-workbook-content-editor.webp",
    "v6B9IVUkpvazguKsmRfC7hidjY": "assets/images/projects/brioform/brioform-workbook-content-editor.webp",
    "7Am3acuCMAwweFAht822UHpF9i8": "assets/images/projects/maitr-iso/maitr-iso-gps-punch-in.webp",
    "ZLYN3NiRxi5Mkp7TmZRbrUEHQVU": "assets/images/projects/maitr-iso/maitr-iso-gps-punch-in.webp",
    "HrrUNcB75FqF0AQuhWehZhtig": "assets/images/projects/maitr-iso/maitr-iso-job-sites-geofencing.webp",
    "HpBH7OvhnsTGlH45W1gxJpPc": "assets/images/projects/maitr-iso/maitr-iso-job-sites-geofencing.webp"
  },

  "priorityImages": ["qwDvSo0wyH4CBjsPBRbzgFhz9fw", "VdvtmjCwdrHBZJznP2uG4jNrQY", "Xc0tjYQZes2PBNvj3inOzDz4C8", "UBNd5jlUG1wEmylSJ7wznbFW7g", "mbeZK7UZB9pgPhcv23zBzRfD5Q"],

  "headings": {
    "2": ["Title"],
    "3": ["Service Title", "Plan Name", "Q",
          ".framer-1s54xgg", ".framer-xx69c7", ".framer-bh896d",
          ".framer-18jp8ya", ".framer-hr4i5r", ".framer-zj5rpr", ".framer-153w9yr",
          ".framer-ev4xq3", ".framer-j7x32y", ".framer-trf8yb", ".framer-18ef2qv",
          ".framer-pku8mp", ".framer-fztt2a", ".framer-10stu2x"]
  },

  "alts": {
    "WBNEBM5pnUK5j0UsSN7OyK3qg": "Hostyo Owner Portal dashboard showing balance, payouts, expenses, forecast and upcoming guest arrivals",
    "oxWt8xDcGexKHzKIkEyNWeSMFR0": "Hostyo CRM and Admin Portal dashboard with tasks, leads, deals and sales pipeline analytics",
    "qwDvSo0wyH4CBjsPBRbzgFhz9fw": "Abeeha Aamir, AI Automation and Full Stack Developer",
    "YajIbdFl3PJfXJWnFnAR3Eo4qI": "Hostyo Owner Portal dashboard",
    "WiWivfOVfUekva1VoE1essROM": "Hostyo CRM and Admin Portal dashboard",
    "v4KobKxlEKdfmj1uBq3WpgmNYo": "BrioForm admin operations dashboard showing active athletes, cohorts, programs, cohort progress and action items",
    "Zlhl9AIHGhqRKfeZAJXWYCClLA": "BrioForm workbook content editor for managing weekly lessons and lesson videos in the 12-week program",
    "7Am3acuCMAwweFAht822UHpF9i8": "MAÎTR-ISO GPS punch screen showing an employee punched in at a job site with automatic punch out and distance from the site",
    "HrrUNcB75FqF0AQuhWehZhtig": "MAÎTR-ISO job site management with addresses, GPS coordinates and geofence radius for each construction site",

    "VdvtmjCwdrHBZJznP2uG4jNrQY": "Abeeha Aamir, AI Automation and Full Stack Developer",
    "PlSkVTwt0uDXQstLN3IOgouTnLc": "Portrait of Abeeha Aamir",
    "ueYuyiIR1alUgWmBw0wNWmXQxc": "Portrait of Abeeha Aamir",
    "hRcGOXDVXdxEFz8STNm7hJuMo": "Portrait of Abeeha Aamir",
    "Zj3ww30Vd98FyOg59ushro8eI": "Portrait of Abeeha Aamir",
    "UehLGUWCfpPB30pYDFQJdfEcVQU": "Portrait of Abeeha Aamir",
    "1N4dQyPfSDSTtXwyuwMLiL3paQ": "Portrait of Abeeha Aamir",
    "ee5a8VlAumEXYx1v5IHKEHlakU": "Portrait of Abeeha Aamir",
    "9z652MG2hXI4KzHMNgZD7MW74L0": "Portrait of Abeeha Aamir",
    "6VpdKCB62meIuEpzD9sJfmeFGA": "Black and white portrait of Abeeha Aamir",
    "Xc0tjYQZes2PBNvj3inOzDz4C8": "Abeeha Aamir, AI Automation and Full Stack Developer",
    "UBNd5jlUG1wEmylSJ7wznbFW7g": "Abeeha Aamir, AI Automation and Full Stack Developer",
    "mbeZK7UZB9pgPhcv23zBzRfD5Q": "Abeeha Aamir, AI Automation and Full Stack Developer",
    "lBLed6OE6HLaGxjfY94L5fw3o": "Abeeha Aamir, AI Automation and Full Stack Developer",
    "WYaxc1xQmwcIs4SmVoxC27Lfhw": "Hostyo Owner Portal dashboard",
    "H1lDnzxdlanaUHMcxUxPg3I9RYM": "Hostyo CRM and Admin Portal dashboard",
    "v6B9IVUkpvazguKsmRfC7hidjY": "BrioForm workbook content editor",
    "ZLYN3NiRxi5Mkp7TmZRbrUEHQVU": "MAÎTR-ISO GPS punch screen",
    "HpBH7OvhnsTGlH45W1gxJpPc": "MAÎTR-ISO job site management screen",
    "4S3yjP7wzYyYmBcoQJ8pzObgJFA": "Placeholder client photo",
    "Va7JZRjhvpxtbQAtScl7FWyws": "Placeholder client photo",
    "tnkQKs6bGodGofwfeF2QYS5g": "Placeholder client photo",
    "c7Ufc5JgRXBihlEgDntv5sWL7s": "Placeholder client photo",
    "1LpIZ0HXEmk9oVakTx3w7f1JB4": "Desk with a laptop showing code, app wireframes, an AI workflow sketch, a Code. Automate. Innovate. mug and React, Next.js and AI Automation books",
    "eQUTXQ8rByuwp6lukPpwibpYYg0": "Techticks office at Chughtai Complex, Bahawalpur"
  },

  "scopedText": [
    { "within": ".framer-8mnrm6", "text": "View Project →" },
    { "within": ".framer-xvpz28", "text": "Abeeha Aamir" },
    { "within": ".framer-tp5g85", "text": "Quick answers about my development and AI automation services." },
    { "within": ".framer-16j6hy0", "text": "What services do you offer?" },
    { "within": ".framer-fglfpw", "text": "Full-stack development, web applications, AI solutions and workflow automation." },
    { "within": ".framer-17zlk0g", "text": "Can you build complete web applications?" },
    { "within": ".framer-1yk03n8", "text": "Yes! From frontend and backend to database and deployment." },
    { "within": ".framer-cxxlgr", "text": "What AI automation solutions do you provide?" },
    { "within": ".framer-1lycyby", "text": "AI chatbots, intelligent agents and automated workflows." },
    { "within": ".framer-1w193h9", "text": "Which tools and technologies do you use?" },
    { "within": ".framer-s3dmae", "text": "React, Next.js, JavaScript, Make, n8n and AI tools." },
    { "within": ".framer-qboia6", "text": "Do you work with international clients?" },
    { "within": ".framer-1iq7fc1", "text": "Yes! I work remotely with clients worldwide." },
    { "within": ".framer-9xhcbf", "text": "Ask a Question" },
    { "within": ".framer-1aj99cu", "text": "n8n Workflow Automation" },
    { "within": ".framer-1iy3p41", "text": "95%" },
    { "within": ".framer-cwo90s", "text": "90%" },
    { "within": ".framer-3eu20h", "text": "90%" },
    { "within": ".framer-14x945y", "text": "88%" }
  ],
  "skillsExtra": [
    { "name": "Prompt Engineering", "level": 90 },
    { "name": "Web Development", "level": 85 },
    { "name": "JavaScript", "level": 80 }
  ],
  "toolLogos": [
    { "src": "assets/images/tools/n8n.svg", "alt": "n8n logo" },
    { "src": "assets/images/tools/make.svg", "alt": "Make.com logo" },
    { "src": "assets/images/tools/zapier.svg", "alt": "Zapier logo" },
    { "src": "assets/images/tools/openai.svg", "alt": "OpenAI logo" },
    { "src": "assets/images/tools/postman.svg", "alt": "Postman logo" },
    { "src": "assets/images/tools/github.svg", "alt": "GitHub logo" }
  ],

  "listExtra": { "within": ".framer-pgfxkk", "prefix": "•\u00a0\u00a0", "items": ["AI Workflow Automation", "AI Agents & Chatbots", "Make.com, n8n & Zapier", "API Integrations & Process Automation"] },
  "storyExtra": { "after": ".framer-1hcgvwu", "id": "pf-story-3", "text": "For me, every project is an opportunity to learn, solve a problem and turn an idea into something meaningful." },

  "teaching": { "after": "framer-y8sqvc", "id": "pf-teaching", "html": "<section id=\"pf-teaching\" class=\"pf-teach\" aria-labelledby=\"pf-teach-title\"><div class=\"pf-teach__card\"><div class=\"pf-teach__text\"><h2 id=\"pf-teach-title\" class=\"pf-teach__title\"><span class=\"pf-teach__script\">Course</span> <span class=\"pf-teach__big\">Instructor</span></h2><p class=\"pf-teach__lead\">I don’t just build AI automations, I teach them too.</p><p>I am an AI Automation instructor at Techticks in Bahawalpur, where I have conducted 3 batches of the AI Automation course. Teaching goes hand in hand with my development work: I train others in the same field I work in every day.</p><ul class=\"pf-teach__facts\"><li><strong>3</strong><span>Batches conducted</span></li><li><strong>Instructor</strong><span>AI Automation course</span></li><li><strong>Techticks</strong><span>Bahawalpur, Pakistan</span></li></ul></div><div class=\"pf-teach__photo\"><img src=\"assets/images/techticks-office.webp\" alt=\"Techticks office in Bahawalpur, where Abeeha Aamir teaches the AI Automation course\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div></div></section>" },

  "extraProjectsOnHome": false,
  "extraProjects": [
    {
      "id": "pf-project-04",
      "cloneOf": ".framer-yilt0s",
      "number": "04",
      "script": "Fourth",
      "title": "n8n Automation – Payout & Accounting Workflows",
      "description": "Nine connected n8n workflows that automate reservation intake, owner payouts, fee segregation, QuickBooks sync and monthly PDF statements for a short-term rental business.",
      "images": [
        {
          "src": "assets/images/projects/n8n-automation/n8n-eligibility-scheduler-worker.webp",
          "alt": "n8n Eligibility and Scheduler Worker workflow that picks reservations ready for payout and calls the owner payout workflow"
        },
        {
          "src": "assets/images/projects/n8n-automation/n8n-monthly-pdf-generator.webp",
          "alt": "n8n Monthly PDF Generator workflow that builds owner statements, converts them to PDF and emails them"
        }
      ]
    },
    {
      "id": "pf-project-05",
      "cloneOf": ".framer-yilt0s",
      "after": "#pf-project-04",
      "number": "05",
      "script": "Fifth",
      "title": "Make.com Automation – Real Estate Deal Pipelines & AI Research",
      "description": "Make.com scenarios that turn deal, deal-rescue and comps submissions into Airtable records, Drive folders, Sheets, Slack alerts and CRM updates, plus a multi-step AI research pipeline.",
      "images": [
        {
          "src": "assets/images/projects/make-automation/make-comps-submission-handler.webp",
          "alt": "Make.com Comps Submission Handler scenario connecting Airtable, Google Drive, Google Sheets, Slack and GoHighLevel"
        },
        {
          "src": "assets/images/projects/make-automation/make-creating-deals.webp",
          "alt": "Make.com Creating Deals scenario: webhook, JSON parsing, Airtable search and a router that creates linked deal records"
        }
      ]
    },
    {
      "id": "pf-project-06",
      "cloneOf": ".framer-yilt0s",
      "after": "#pf-project-05",
      "number": "06",
      "script": "Sixth",
      "title": "Zapier Automation – Lead Outreach & CRM Routing",
      "description": "Two multi-path Zapier zaps that route every lead in a Google Sheet by status, write a personalised Gmail draft with AI by Zapier, create the Zoho CRM record and archive the row.",
      "images": [
        {
          "src": "assets/images/projects/zapier-automation/zapier-lead-outreach-router-full.webp",
          "alt": "Zapier Lead Outreach Router zap with paths for No Email, EOI and Early days leads"
        },
        {
          "src": "assets/images/projects/zapier-automation/zapier-contact-status-router.webp",
          "alt": "Zapier Contact Status Router zap with ten status paths, each creating a Gmail draft and a Zoho CRM entry"
        }
      ]
    }
  ],
  "links": [
    { "selector": ".framer-ly12b8", "href": "assets/Abeeha-Aamir-Resume.pdf", "label": "View Abeeha Aamir's CV (PDF, opens in a new tab)" },
    { "selector": ".framer-15xwglg, .framer-1tecrea, .framer-lhpl2v, .framer-a6fu5g, .framer-18ibp5k, .framer-skw540", "href": "mailto:abeehaaamirr@gmail.com", "label": "Email Abeeha: abeehaaamirr@gmail.com" },
    { "selector": ".framer-12a88nl, .framer-z95ee4, .framer-1y0xpjo, .framer-1btkmgk, .framer-g6m2p6", "href": "tel:+923298891430", "label": "Call Abeeha: +92 329 8891430" },
    { "selector": ".framer-199atu3", "href": "https://github.com/abeehaaamirr", "anchor": "GitHub profile (opens in a new tab)" },
    { "selector": ".framer-n7kpba", "href": "https://www.linkedin.com/in/abeeha-aamir-/", "anchor": "LinkedIn profile (opens in a new tab)" },
    { "selector": ".framer-1vallcp", "href": "https://www.google.com/maps/search/?api=1&query=Bahawalpur%2C%20Pakistan", "label": "Open Bahawalpur, Pakistan in Google Maps (opens in a new tab)" },

    { "selector": "#pf-project-04 .framer-nerkb4", "href": "projects/n8n-payout-accounting-automation", "label": "View project: n8n Automation – Payout & Accounting Workflows" },
    { "selector": "#pf-project-05 .framer-nerkb4", "href": "projects/make-real-estate-automation", "label": "View project: Make.com Automation – Real Estate Deal Pipelines & AI Research" },
    { "selector": "#pf-project-06 .framer-nerkb4", "href": "projects/zapier-lead-outreach-automation", "label": "View project: Zapier Automation – Lead Outreach & CRM Routing" },
    { "selector": "#pf-svc-07 .pf-svc-wide__btn", "href": "projects" },
    { "selector": ".framer-q8xdzt", "href": "projects", "anchor": "View all projects by Abeeha Aamir" },
    { "selector": ".framer-2b863c", "href": "projects/hostyo-custom-crm-owner-portal", "anchor": "View project: Hostyo – Custom CRM & Owner Portal" },
    { "selector": ".framer-1q4fmzq", "href": "projects/hostyo-custom-crm-owner-portal", "label": "View project: Hostyo – Custom CRM & Owner Portal" },
    { "selector": ".framer-1ursfq3", "href": "projects/brioform-athlete-development-platform", "anchor": "View project: BrioForm – The Athlete Standard" },
    { "selector": ".framer-1c90wjp", "href": "projects/brioform-athlete-development-platform", "label": "View project: BrioForm – The Athlete Standard" },
    { "selector": ".framer-jo359c", "href": "projects/maitr-iso-workforce-management-app", "anchor": "View project: MAÎTR-ISO – Workforce Management Web & Mobile App" },
    { "selector": ".framer-16uzqtl", "href": "projects/maitr-iso-workforce-management-app", "label": "View project: MAÎTR-ISO – Workforce Management Web & Mobile App" },
    { "selector": ".framer-1kh2pnn", "href": "projects/maitr-iso-workforce-management-app", "label": "View project: MAÎTR-ISO – Workforce Management Web & Mobile App" },

    { "selector": ".framer-bhx0qq", "href": "contact.html" },
    { "selector": ".framer-gbudbv", "href": "contact.html" },
    { "selector": ".framer-amh8ml", "href": "contact.html" },
    { "selector": ".framer-obj9e", "href": "contact.html" },
    { "selector": ".framer-1a0f18u", "href": "contact.html" },
    { "selector": ".framer-om3m7u", "href": "contact.html" },
    { "selector": ".framer-1j2tlpc", "href": "projects", "label": "Learn more: Frontend Development projects" },
    { "selector": ".framer-12sb9r", "href": "projects", "label": "Learn more: Backend Development projects" },
    { "selector": ".framer-1v383ye", "href": "projects", "label": "Learn more: Full-Stack Web App projects" },
    { "selector": ".framer-lw09bk", "href": "projects", "label": "Learn more: API Integration projects" },
    { "selector": ".framer-16jpylm", "href": "projects", "label": "Learn more: Website Development projects" },
    { "selector": ".framer-1knuddf", "href": "projects", "label": "Learn more: Maintenance & Optimization projects" }
  ],

  "colors": {
    "f6f0e8": "e6eae7",
    "f5eee6": "e9ecea",
    "a9271f": "5e6b63",
    "5a1311": "3a423d",
    "3b1513": "262b28",
    "7a5b57": "5a645e",
    "f0948a": "b2beb5",
    "f7d9b8": "eef1ef"
  },

  "colorOverrides": {
    "rgba(255, 255, 255, 0.7)": "rgba(255, 255, 255, 0.92)",
    "rgba(246, 240, 232, 0.65)": "rgba(246, 240, 232, 1)",
    "rgba(246, 240, 232, 0.8)": "rgba(246, 240, 232, 1)"
  },

  "siteUrl": "https://abeehaaamir-v1.vercel.app",
  "removeElements": ["framer-wzv16g", "framer-trv41i", "framer-lujurz", "framer-1fhy9na", "framer-vnwtwj", "framer-19hw81p", "framer-1k2qkba", "#__framer-badge-container"],

  "contactForm": {
    "endpoint": "/api/contact",
    "email": "abeehaaamirr@gmail.com",
    "extraServices": ["AI Automation"]
  },

  "pages": {
    "index.html": {
      "title": "Abeeha Aamir — AI Automation & Full Stack Developer",
      "description": "Abeeha Aamir is an AI automation and full stack developer building websites, web apps, custom CRMs and n8n, Make.com and Zapier business automations.",
      "h1Suffix": " — Abeeha Aamir, AI Automation & Full Stack Developer"
    },
    "about.html": {
      "title": "About Abeeha Aamir — AI Automation & Full Stack Developer",
      "description": "Meet Abeeha Aamir: her story, career and skills in AI automation, n8n, Make.com, Zapier, OpenAI and full stack web development.",
      "h1Suffix": " Aamir — AI Automation & Full Stack Developer"
    },
    "services.html": {
      "title": "Web Development & AI Automation Services | Abeeha Aamir",
      "description": "Website development, full-stack web apps, API integrations and AI business automation services by Abeeha Aamir. See how I work and read the FAQs.",
      "h1Suffix": ": Web Development & AI Automation"
    },
    "contact.html": {
      "title": "Contact Abeeha Aamir — Web Development & AI Automation",
      "description": "Have a project in mind? Send Abeeha Aamir a message about a website, web app or AI automation. Based in Bahawalpur, Pakistan, working with clients worldwide.",
      "h1Suffix": " — Contact Abeeha Aamir"
    }
  }
};
