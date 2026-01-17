import { db } from "./db";
import { kxpPapers, kxpDomainTags, kxpMentorProfiles, kxpWebinars, kxpProjects, users } from "@shared/schema";
import { sql } from "drizzle-orm";

async function seedKxpData() {
  console.log("Starting KXP seed...");

  const sampleDomains = [
    { name: "Machine Learning", slug: "machine-learning", papersCount: 1250, color: "#3B82F6" },
    { name: "Natural Language Processing", slug: "nlp", papersCount: 890, color: "#10B981" },
    { name: "Computer Vision", slug: "computer-vision", papersCount: 720, color: "#8B5CF6" },
    { name: "Cybersecurity", slug: "cybersecurity", papersCount: 540, color: "#EF4444" },
    { name: "Data Science", slug: "data-science", papersCount: 980, color: "#F59E0B" },
    { name: "Blockchain", slug: "blockchain", papersCount: 320, color: "#6366F1" },
    { name: "Cloud Computing", slug: "cloud-computing", papersCount: 450, color: "#06B6D4" },
    { name: "Artificial Intelligence", slug: "artificial-intelligence", papersCount: 1580, color: "#EC4899" },
    { name: "Robotics", slug: "robotics", papersCount: 380, color: "#84CC16" },
    { name: "IoT", slug: "iot", papersCount: 290, color: "#14B8A6" },
  ];

  console.log("Seeding domain tags...");
  for (const domain of sampleDomains) {
    await db.insert(kxpDomainTags).values(domain).onConflictDoNothing();
  }

  const samplePapers = [
    {
      title: "Attention Is All You Need",
      abstract: "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks in an encoder-decoder configuration. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms.",
      authors: "Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Łukasz Kaiser, Illia Polosukhin",
      venue: "NeurIPS 2017",
      year: 2017,
      pdfUrl: "https://arxiv.org/pdf/1706.03762.pdf",
      doiUrl: "https://doi.org/10.48550/arXiv.1706.03762",
      citationCount: 89542,
      viewsCount: 245000,
      savesCount: 15420,
      domainTags: "machine-learning,nlp,artificial-intelligence",
      keywords: "transformer,attention,deep learning,neural networks",
      visibility: "public" as const,
    },
    {
      title: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding",
      abstract: "We introduce a new language representation model called BERT, which stands for Bidirectional Encoder Representations from Transformers. BERT is designed to pretrain deep bidirectional representations from unlabeled text.",
      authors: "Jacob Devlin, Ming-Wei Chang, Kenton Lee, Kristina Toutanova",
      venue: "NAACL 2019",
      year: 2019,
      pdfUrl: "https://arxiv.org/pdf/1810.04805.pdf",
      doiUrl: "https://doi.org/10.48550/arXiv.1810.04805",
      citationCount: 78234,
      viewsCount: 198000,
      savesCount: 12890,
      domainTags: "nlp,machine-learning,artificial-intelligence",
      keywords: "BERT,language model,NLP,transformer",
      visibility: "public" as const,
    },
    {
      title: "Deep Residual Learning for Image Recognition",
      abstract: "Deeper neural networks are more difficult to train. We present a residual learning framework to ease the training of networks that are substantially deeper than those used previously.",
      authors: "Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun",
      venue: "CVPR 2016",
      year: 2016,
      pdfUrl: "https://arxiv.org/pdf/1512.03385.pdf",
      doiUrl: "https://doi.org/10.1109/CVPR.2016.90",
      citationCount: 156789,
      viewsCount: 320000,
      savesCount: 18900,
      domainTags: "computer-vision,machine-learning,artificial-intelligence",
      keywords: "ResNet,deep learning,image recognition,CNN",
      visibility: "public" as const,
    },
    {
      title: "GPT-4 Technical Report",
      abstract: "We report the development of GPT-4, a large-scale, multimodal model which can accept image and text inputs and produce text outputs. GPT-4 exhibits human-level performance on various professional and academic benchmarks.",
      authors: "OpenAI",
      venue: "arXiv 2023",
      year: 2023,
      pdfUrl: "https://arxiv.org/pdf/2303.08774.pdf",
      doiUrl: "https://doi.org/10.48550/arXiv.2303.08774",
      citationCount: 4521,
      viewsCount: 890000,
      savesCount: 25600,
      domainTags: "artificial-intelligence,nlp,machine-learning",
      keywords: "GPT-4,large language model,multimodal,AI",
      visibility: "public" as const,
    },
    {
      title: "A Survey on Zero-Trust Network Security",
      abstract: "Zero Trust is a security concept centered on the belief that organizations should not automatically trust anything inside or outside its perimeters. This paper surveys the state-of-the-art in Zero Trust architectures.",
      authors: "Sarah Chen, Michael Rodriguez, James Wilson",
      venue: "IEEE S&P 2024",
      year: 2024,
      pdfUrl: "https://example.com/zero-trust-survey.pdf",
      citationCount: 156,
      viewsCount: 8900,
      savesCount: 890,
      domainTags: "cybersecurity,cloud-computing",
      keywords: "zero trust,network security,authentication,cybersecurity",
      visibility: "public" as const,
    },
    {
      title: "Scalable and Secure Blockchain Consensus Mechanisms",
      abstract: "This paper presents a comprehensive analysis of consensus mechanisms in blockchain systems, focusing on scalability and security trade-offs.",
      authors: "Ahmed Khan, Lisa Park, David Brown",
      venue: "ACM CCS 2023",
      year: 2023,
      pdfUrl: "https://example.com/blockchain-consensus.pdf",
      citationCount: 89,
      viewsCount: 4500,
      savesCount: 450,
      domainTags: "blockchain,cybersecurity",
      keywords: "blockchain,consensus,distributed systems,security",
      visibility: "public" as const,
    },
    {
      title: "Edge Computing for Real-Time IoT Applications",
      abstract: "We propose a novel edge computing framework that enables real-time processing of IoT sensor data with minimal latency and improved energy efficiency.",
      authors: "Priya Sharma, Wei Zhang, Carlos Martinez",
      venue: "IEEE IoT Journal 2024",
      year: 2024,
      pdfUrl: "https://example.com/edge-iot.pdf",
      citationCount: 42,
      viewsCount: 3200,
      savesCount: 320,
      domainTags: "iot,cloud-computing,data-science",
      keywords: "edge computing,IoT,real-time,sensors",
      visibility: "public" as const,
    },
    {
      title: "Federated Learning: Challenges and Opportunities",
      abstract: "Federated learning enables training machine learning models across decentralized data sources. This survey covers key challenges including communication efficiency, privacy, and heterogeneity.",
      authors: "Emma Thompson, Ryan Lee, Sophia Garcia",
      venue: "ICML 2023",
      year: 2023,
      pdfUrl: "https://example.com/federated-learning.pdf",
      citationCount: 892,
      viewsCount: 15600,
      savesCount: 1890,
      domainTags: "machine-learning,data-science,artificial-intelligence",
      keywords: "federated learning,privacy,distributed ML",
      visibility: "public" as const,
    },
  ];

  console.log("Seeding papers...");
  for (const paper of samplePapers) {
    await db.insert(kxpPapers).values(paper).onConflictDoNothing();
  }

  const existingUsers = await db.select().from(users).limit(5);
  
  if (existingUsers.length > 0) {
    console.log("Seeding mentor profiles...");
    const mentorData = [
      {
        userId: existingUsers[0].id,
        headline: "AI Research Scientist | ML Expert",
        bio: "10+ years in machine learning research. Published in top venues including NeurIPS, ICML, and CVPR.",
        expertiseTags: "machine-learning,deep-learning,computer-vision",
        languages: "English,Hindi",
        timezone: "Asia/Dubai",
        hourlyRate: 150,
        currency: "AED" as const,
        isVerified: true,
        isAvailable: true,
        totalBookings: 45,
        avgRating: 49,
      },
    ];

    for (const mentor of mentorData) {
      await db.insert(kxpMentorProfiles).values(mentor).onConflictDoNothing();
    }

    console.log("Seeding webinars...");
    const webinarData = [
      {
        hostId: existingUsers[0].id,
        title: "Introduction to Large Language Models",
        description: "Learn the fundamentals of LLMs, from architecture to fine-tuning techniques. Perfect for researchers and practitioners.",
        tags: "llm,nlp,machine-learning",
        webinarType: "lecture" as const,
        scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        durationMinutes: 90,
        meetingProvider: "zoom" as const,
        visibility: "public" as const,
        maxAttendees: 100,
        recordingAllowed: true,
        transcriptAllowed: true,
        attendeesCount: 42,
        status: "scheduled" as const,
      },
      {
        hostId: existingUsers[0].id,
        title: "Academic Writing Workshop: Publishing in Top Venues",
        description: "Master the art of academic writing. Learn how to structure papers, respond to reviews, and target top conferences.",
        tags: "academic-writing,publishing,research",
        webinarType: "lecture" as const,
        scheduledAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        durationMinutes: 120,
        meetingProvider: "meet" as const,
        visibility: "public" as const,
        maxAttendees: 50,
        recordingAllowed: true,
        transcriptAllowed: true,
        attendeesCount: 28,
        status: "scheduled" as const,
      },
    ];

    for (const webinar of webinarData) {
      await db.insert(kxpWebinars).values(webinar).onConflictDoNothing();
    }

    console.log("Seeding projects...");
    const projectData = [
      {
        ownerId: existingUsers[0].id,
        name: "AI-Powered Research Assistant",
        description: "Building an AI assistant that helps researchers find relevant papers, summarize content, and identify research gaps.",
        tags: "ai,research,nlp,machine-learning",
        visibility: "public" as const,
        status: "active",
        membersCount: 4,
        tasksCount: 12,
      },
    ];

    for (const project of projectData) {
      await db.insert(kxpProjects).values(project).onConflictDoNothing();
    }
  }

  console.log("KXP seed completed successfully!");
}

seedKxpData()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
