import { BulletSample } from "../types";

export const BULLET_SAMPLES: BulletSample[] = [
  // SOFTWARE & PYTHON AI
  {
    id: "soft_1",
    category: "Software",
    actionVerb: "Optimized",
    formulaType: "XYZ",
    original: "Sped up a backend server written in Python.",
    enhanced: "Optimized API response time by 42% by implementing server-side Redis caching and refining Postgres query indices, facilitating 15K daily active users.",
    impactMetrics: "42% response speed, 15K concurrent users"
  },
  {
    id: "soft_2",
    category: "Software",
    actionVerb: "Developed",
    formulaType: "STAR",
    original: "Made a website for checking resume text.",
    enhanced: "Designed and developed an asynchronous full-stack resume analysis web app using React, Express, and Gemini API, handling 500+ daily uploads with sub-3s response latency.",
    impactMetrics: "Sub-3s latency, 500+ daily uploads"
  },
  {
    id: "soft_3",
    category: "Software",
    actionVerb: "Automated",
    formulaType: "XYZ",
    original: "Wrote python scripts to test the API.",
    enhanced: "Automated end-to-end integration testing using PyTest and GitHub Actions, cutting continuous integration pipeline failures by 30% and saving 10 developer-hours per week.",
    impactMetrics: "30% fewer bugs, 10 hours saved per week"
  },
  {
    id: "soft_4",
    category: "Software",
    actionVerb: "Refactored",
    formulaType: "XYZ",
    original: "Reorganized dirty javascript code.",
    enhanced: "Refactored React state management across 15 legacy components to use Context, resolving 5 memory leak issues and streamlining developer onboarding by 3 days.",
    impactMetrics: "Solved 5 memory leaks, 3 days saved"
  },
  {
    id: "soft_5",
    category: "Software",
    actionVerb: "Scaled",
    formulaType: "XYZ",
    original: "Pushed our web server on Docker.",
    enhanced: "Scaled API infrastructure by containerizing nodes using Docker and AWS ECS, maintaining 99.98% uptime during a 4x seasonal traffic spike.",
    impactMetrics: "99.98% uptime, 4x scalable throughput"
  },

  // DATA SCIENCE & AI
  {
    id: "ds_1",
    category: "Data Science & AI",
    actionVerb: "Trained",
    formulaType: "XYZ",
    original: "Trained an image model on pictures.",
    enhanced: "Trained a ResNet50 convolutional neural network on 80K image samples using PyTorch, achieving 96.4% F1-score classification accuracy and reducing manual checking errors by 80%.",
    impactMetrics: "96.4% F1-score, 80% error reduction"
  },
  {
    id: "ds_2",
    category: "Data Science & AI",
    actionVerb: "Implemented",
    formulaType: "XYZ",
    original: "Set up a RAG system and vector database.",
    enhanced: "Implemented a Retrieval-Augmented Generation (RAG) chatbot using LangChain and ChromaDB, reducing human customer-support ticket volume by 35% through instant answers.",
    impactMetrics: "35% fewer support tickets, 100% automated parsing"
  },
  {
    id: "ds_3",
    category: "Data Science & AI",
    actionVerb: "Fine-tuned",
    formulaType: "STAR",
    original: "Modified Llama model for business reports.",
    enhanced: "Fine-tuned LLaMA-3-8B using QLoRA parameters on 10K internal domain documents, yielding a 15% increase in sentiment analytical precision over baseline GPT models.",
    impactMetrics: "15% sentiment accuracy improvement"
  },
  {
    id: "ds_4",
    category: "Data Science & AI",
    actionVerb: "Engineered",
    formulaType: "XYZ",
    original: "Cleaned data for machine learning pipeline.",
    enhanced: "Engineered robust Pandas-based ETL pipelines to process 5M+ records of unstructured user feedback daily, boosting backend data cleansing throughput by 65%.",
    impactMetrics: "Cleaned 5M+ daily records, 65% faster"
  },

  // PRODUCT MANAGEMENT
  {
    id: "pm_1",
    category: "Product Management",
    actionVerb: "Spearheaded",
    formulaType: "STAR",
    original: "Led a feature project to add messaging.",
    enhanced: "Spearheaded product discovery and design for real-time in-app chatting, boosting active retention rate by 18% over a 2-month post-launch tracking period.",
    impactMetrics: "18% user retention, 2-month phase"
  },
  {
    id: "pm_2",
    category: "Product Management",
    actionVerb: "Defined",
    formulaType: "XYZ",
    original: "Wrote PRDs and looked at analytics.",
    enhanced: "Defined UX tracking events using Mixpanel, identifying a major checkout funnel bottleneck, leading to subsequent redesign that recovered $45K in lost revenue.",
    impactMetrics: "$45K recovered revenue, 18% exit reduction"
  },
  {
    id: "pm_3",
    category: "Product Management",
    actionVerb: "Coordinated",
    formulaType: "XYZ",
    original: "Kept tech guys and marketing guys on time.",
    enhanced: "Coordinated cross-functional scrum sprints across 12 engineers, 2 designers, and marketing leads, delivering the Q3 product release 4 days ahead of scheduled milestones.",
    impactMetrics: "16-person sprint, 4 days early"
  },

  // MARKETING & COMMUNICATIONS
  {
    id: "mkt_1",
    category: "Marketing",
    actionVerb: "Increased",
    formulaType: "XYZ",
    original: "Ran online ads and wrote social media updates.",
    enhanced: "Increased LinkedIn organic impressions by 125% and drove 8.2K qualified website visits by crafting a high-impact narrative series featuring technical tutorials.",
    impactMetrics: "125% impressions, 8.2K site sessions"
  },
  {
    id: "mkt_2",
    category: "Marketing",
    actionVerb: "Managed",
    formulaType: "CAR",
    original: "Had an ad budget and spent it.",
    enhanced: "Managed a $5K monthly performance marketing budget across Google Ads, lowering general Cost Per Click (CPC) by 24% while driving a 3x lift in registration conversions.",
    impactMetrics: "24% CPC reduction, 300% conversion spike"
  },

  // FINANCE & STRATEGY
  {
    id: "fin_1",
    category: "Finance",
    actionVerb: "Analyzed",
    formulaType: "XYZ",
    original: "Looked at company sheets to save money.",
    enhanced: "Analyzed quarterly department expenditures across 8 business domains, identifying redundant subscription models to capture $34K in annual run-rate savings.",
    impactMetrics: "$34K saved annually, audited 8 domains"
  },
  {
    id: "fin_2",
    category: "Finance",
    actionVerb: "Forecasted",
    formulaType: "XYZ",
    original: "Created spreadsheet models of traffic and cash.",
    enhanced: "Forecasted standard dynamic cash-flows and hardware resource cost models for Q4 scaling, allowing the board to allocate $120K in hardware expansion with minimal friction.",
    impactMetrics: "$120K budget confidence, 98% forecasting precision"
  },

  // CONSULTING
  {
    id: "con_1",
    category: "Consulting",
    actionVerb: "Formulated",
    formulaType: "CAR",
    original: "Gave recommendations to a small startup.",
    enhanced: "Formulated a comprehensive go-to-market and expansion framework for an edtech client, resulting in successful Series A fundraising of $1.5M within 6 months.",
    impactMetrics: "$1.5M funding raised, 6-month timeline"
  },
  {
    id: "con_2",
    category: "Consulting",
    actionVerb: "Audited",
    formulaType: "STAR",
    original: "Looked at the workflow of developers.",
    enhanced: "Audited software deployment processes for an regional retail vendor, reducing lead-time to production from 14 days down to 2 days by introducing Git Flow models.",
    impactMetrics: "14 to 2 days shift, 85% delivery reduction"
  },

  // ELECTRONICS (VLSI, EMBEDDED & ARDUINO)
  {
    id: "vlsi_1",
    category: "Electronics & VLSI",
    actionVerb: "Synthesized",
    formulaType: "XYZ",
    original: "Wrote Verilog for a FIFO controller.",
    enhanced: "Synthesized an 8-bit synchronous FIFO memory controller in Verilog using Synopsys Design Compiler, reducing dynamic power dissipation by 21% while operating at 250 MHz.",
    impactMetrics: "21% dynamic power saved, 250 MHz clock speed"
  },
  {
    id: "vlsi_2",
    category: "Electronics & VLSI",
    actionVerb: "Programmed",
    formulaType: "XYZ",
    original: "Wrote embedded C code to read sensor data.",
    enhanced: "Programmed an ARM Cortex-M4 microcontroller in Embedded C to read SPI gyro-sensors, implementing a complementary filtering algorithm to reduce reading noise by 35%.",
    impactMetrics: "35% noise filtering, SPI communication"
  },
  {
    id: "vlsi_3",
    category: "Electronics & VLSI",
    actionVerb: "Optimized",
    formulaType: "CAR",
    original: "Designed circuits on a breadboard.",
    enhanced: "Optimized a 4-layer PCB sensor board in KiCAD using ground isolation techniques, preventing 15dB of electromagnetic crosstalk between high-speed signal tracks.",
    impactMetrics: "15dB EMI isolation, 4-layer routing"
  },
  {
    id: "vls_4",
    category: "Electronics & VLSI",
    actionVerb: "Modeled",
    formulaType: "XYZ",
    original: "Did MATLAB processing on signals.",
    enhanced: "Modeled an Infinite Impulse Response (IIR) butterworth bandpass filter in MATLAB to isolate electrocardiogram (ECG) data, solving 90Hz noise frequencies for diagnostic accuracy.",
    impactMetrics: "Isolate ECG beats, 90Hz noise rejection"
  },
  {
    id: "vlsi_5",
    category: "Electronics & VLSI",
    actionVerb: "Simulated",
    formulaType: "STAR",
    original: "Did SPICE simulations for amplifier circuits.",
    enhanced: "Simulated differential amplifier circuit configurations in LTSpice to analyze open-loop gain drift, boosting thermal operating range stability by 15% across -40C to 85C conditions.",
    impactMetrics: "15% temperature tolerance, differential gain"
  }
];
