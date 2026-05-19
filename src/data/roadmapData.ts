import type { Milestone, RoadmapStageSeed } from '../types';

export const stageUnlockNarratives: Record<string, string> = {
  stage_1:
    'Your operation begins. Every elite cloud security engineer started exactly where you are now. The cloud holds secrets - learn to find them.',
  stage_2:
    "The fundamentals are yours. Now we go deeper. Threats are no longer abstract - you're beginning to see the attack surface.",
  stage_3:
    "You've crossed into advanced territory. The gap between you and most professionals is widening. Think like an attacker. Defend like an architect.",
  stage_4:
    "Few reach this level. This is where mastery begins. You're not just learning security - you're engineering it at scale.",
  all_complete: 'Objective complete. You are now among the elite. The cloud bends to your will.'
};

export const roadmapData: RoadmapStageSeed[] = [
  {
    id: 'stage_1',
    title: 'Beginner Foundations',
    level: 'beginner',
    description: 'Build the cloud, networking, IAM, Linux, and security foundations every operator needs.',
    estimatedWeeks: 8,
    xpPool: 800,
    unlockText: stageUnlockNarratives.stage_1,
    resources: [
      { label: 'AWS Free Tier Account Setup', url: 'https://aws.amazon.com/free' },
      { label: 'AWS Cloud Practitioner Essentials (free)', url: 'https://explore.skillbuilder.aws/learn/course/134' },
      { label: 'TryHackMe - Cloud Security Path', url: 'https://tryhackme.com/path/outline/cloud' },
      { label: 'OWASP Cloud Security Project', url: 'https://owasp.org/www-project-cloud-security' }
    ],
    topics: [
      {
        id: 'topic_1_1',
        title: 'Cloud Computing Fundamentals',
        description: 'Understand cloud service models, responsibility boundaries, accounts, regions, and consoles.',
        xpReward: 70,
        tasks: [
          { title: 'What is Cloud Computing? Read AWS/Azure/GCP introductions', minutes: 20, type: 'read', xp: 10 },
          { title: 'Understand IaaS, PaaS, SaaS with real examples', minutes: 30, type: 'read', xp: 10 },
          { title: 'Shared Responsibility Model - who secures what?', minutes: 25, type: 'read', xp: 15 },
          { title: 'Set up a free-tier AWS account (or GCP/Azure)', minutes: 45, type: 'lab', xp: 20 },
          { title: 'Explore the cloud console - identify regions, zones, and services', minutes: 30, type: 'lab', xp: 15 }
        ]
      },
      {
        id: 'topic_1_2',
        title: 'Networking for Cloud Security',
        description: 'Refresh network fundamentals and apply them to VPC design and traffic controls.',
        xpReward: 85,
        tasks: [
          { title: 'OSI model and TCP/IP stack refresher', minutes: 30, type: 'read', xp: 10 },
          { title: 'VPC (Virtual Private Cloud) concepts', minutes: 25, type: 'read', xp: 15 },
          { title: 'Subnets, CIDRs, routing tables explained', minutes: 30, type: 'read', xp: 15 },
          { title: 'Create a basic VPC with public/private subnets (AWS lab)', minutes: 60, type: 'lab', xp: 25 },
          { title: 'Security Groups vs NACLs - hands-on comparison', minutes: 45, type: 'lab', xp: 20 }
        ]
      },
      {
        id: 'topic_1_3',
        title: 'Identity and Access Management (IAM) Basics',
        description: 'Learn users, roles, policies, MFA, and least privilege as the backbone of cloud security.',
        xpReward: 80,
        tasks: [
          { title: 'What is IAM? Users, Groups, Roles, Policies', minutes: 30, type: 'read', xp: 10 },
          { title: 'Principle of Least Privilege explained', minutes: 20, type: 'read', xp: 10 },
          { title: 'Create IAM users and attach policies (AWS lab)', minutes: 45, type: 'lab', xp: 25 },
          { title: 'Enable MFA on your root/admin account', minutes: 20, type: 'lab', xp: 20 },
          { title: 'Understand IAM policy JSON structure', minutes: 30, type: 'read', xp: 15 }
        ]
      },
      {
        id: 'topic_1_4',
        title: 'Linux & CLI for Cloud',
        description: 'Use Linux, SSH, scripting, and cloud CLIs for practical operations.',
        xpReward: 65,
        tasks: [
          { title: 'Essential Linux commands for cloud ops', minutes: 45, type: 'read', xp: 10 },
          { title: 'SSH into a cloud VM (EC2 or Compute Engine)', minutes: 30, type: 'lab', xp: 20 },
          { title: 'Basic bash scripting for automation', minutes: 60, type: 'lab', xp: 20 },
          { title: 'Install and configure AWS CLI / gcloud CLI', minutes: 30, type: 'lab', xp: 15 }
        ]
      },
      {
        id: 'topic_1_5',
        title: 'Introduction to Cloud Security',
        description: 'Survey attacks, cloud risk patterns, breach case studies, and baseline controls.',
        xpReward: 85,
        tasks: [
          { title: 'Common cloud attack vectors overview', minutes: 30, type: 'read', xp: 15 },
          { title: 'The OWASP Cloud Security Top 10', minutes: 40, type: 'read', xp: 15 },
          { title: 'Real-world cloud breach case studies (Capital One, Twitch)', minutes: 45, type: 'research', xp: 20 },
          { title: 'Security baseline checklist for a new cloud account', minutes: 30, type: 'lab', xp: 20 }
        ]
      }
    ]
  },
  {
    id: 'stage_2',
    title: 'Intermediate Cloud Security',
    level: 'intermediate',
    description: 'Deepen IAM, data protection, monitoring, compliance, and container security skills.',
    estimatedWeeks: 12,
    xpPool: 1800,
    unlockText: stageUnlockNarratives.stage_2,
    resources: [
      { label: 'AWS Security Learning Plan', url: 'https://explore.skillbuilder.aws/learn/lp/97' },
      { label: 'CloudGoat (Vulnerable AWS Lab)', url: 'https://github.com/RhinoSecurityLabs/cloudgoat' },
      { label: 'Kubernetes Security Best Practices', url: 'https://kubernetes.io/docs/concepts/security' },
      { label: 'PortSwigger Web Security Academy (free)', url: 'https://portswigger.net/web-security' }
    ],
    topics: [
      {
        id: 'topic_2_1',
        title: 'Identity & Access Management (Advanced)',
        description: 'Handle federated identity, cross-account roles, SCPs, analyzers, and escalation risk.',
        xpReward: 145,
        tasks: [
          { title: 'IAM roles for EC2 instances and cross-account access', minutes: 45, type: 'lab', xp: 25 },
          { title: 'AWS Organizations and Service Control Policies (SCPs)', minutes: 40, type: 'read', xp: 20 },
          { title: 'OAuth 2.0 and OIDC in cloud environments', minutes: 45, type: 'read', xp: 20 },
          { title: 'Federated identity with SAML and SSO', minutes: 45, type: 'read', xp: 20 },
          { title: 'Privilege escalation via IAM - lab walkthrough', minutes: 60, type: 'lab', xp: 35 },
          { title: 'IAM Access Analyzer - detect over-privileged roles', minutes: 45, type: 'lab', xp: 25 }
        ]
      },
      {
        id: 'topic_2_2',
        title: 'Data Security & Encryption',
        description: 'Protect cloud data with encryption, KMS, TLS, secrets, and storage hardening.',
        xpReward: 130,
        tasks: [
          { title: 'Encryption at rest vs in transit', minutes: 30, type: 'read', xp: 15 },
          { title: 'KMS (Key Management Service) - key hierarchy and usage', minutes: 45, type: 'read', xp: 20 },
          { title: 'Encrypt an S3 bucket and EBS volume (lab)', minutes: 45, type: 'lab', xp: 30 },
          { title: 'S3 bucket misconfigurations - the #1 data breach vector', minutes: 40, type: 'lab', xp: 30 },
          { title: 'TLS/SSL certificate management with ACM', minutes: 30, type: 'lab', xp: 20 },
          { title: 'Secrets Manager vs Parameter Store - when to use each', minutes: 30, type: 'read', xp: 15 }
        ]
      },
      {
        id: 'topic_2_3',
        title: 'Network Security (Advanced)',
        description: 'Apply WAF, DDoS protection, private connectivity, flow logs, and hub-spoke design.',
        xpReward: 135,
        tasks: [
          { title: 'AWS WAF - Web Application Firewall setup and rules', minutes: 60, type: 'lab', xp: 35 },
          { title: 'AWS Shield (Standard vs Advanced) - DDoS protection', minutes: 30, type: 'read', xp: 20 },
          { title: 'VPN and Direct Connect security', minutes: 40, type: 'read', xp: 20 },
          { title: 'Network traffic inspection with VPC Flow Logs', minutes: 45, type: 'lab', xp: 25 },
          { title: 'Implement a hub-and-spoke network architecture', minutes: 60, type: 'lab', xp: 35 }
        ]
      },
      {
        id: 'topic_2_4',
        title: 'Logging, Monitoring & Alerting',
        description: 'Instrument CloudTrail, CloudWatch, anomaly detection, and account-level alerts.',
        xpReward: 115,
        tasks: [
          { title: 'AWS CloudTrail - what it logs and why it matters', minutes: 30, type: 'read', xp: 15 },
          { title: 'Enable CloudTrail and query events (lab)', minutes: 45, type: 'lab', xp: 25 },
          { title: 'AWS CloudWatch - metrics, alarms, dashboards', minutes: 45, type: 'lab', xp: 25 },
          { title: 'Detecting anomalies in cloud logs', minutes: 45, type: 'lab', xp: 30 },
          { title: 'Set up billing alerts and unusual activity notifications', minutes: 30, type: 'lab', xp: 20 }
        ]
      },
      {
        id: 'topic_2_5',
        title: 'Compliance & Governance Basics',
        description: 'Connect compliance requirements to configuration tracking and centralized findings.',
        xpReward: 100,
        tasks: [
          { title: 'CIS AWS Foundations Benchmark', minutes: 40, type: 'read', xp: 20 },
          { title: 'AWS Config - resource compliance tracking', minutes: 45, type: 'lab', xp: 25 },
          { title: 'AWS Security Hub - centralized findings overview', minutes: 30, type: 'lab', xp: 20 },
          { title: 'GDPR, HIPAA, PCI-DSS in cloud context', minutes: 45, type: 'read', xp: 20 },
          { title: 'Understand Shared Compliance Responsibility model', minutes: 25, type: 'read', xp: 15 }
        ]
      },
      {
        id: 'topic_2_6',
        title: 'Containers & Kubernetes Security Intro',
        description: 'Learn container fundamentals, scanning, Kubernetes attack surface, RBAC, and managed clusters.',
        xpReward: 130,
        tasks: [
          { title: 'Docker fundamentals for security practitioners', minutes: 45, type: 'read', xp: 20 },
          { title: 'Container image scanning with Trivy', minutes: 45, type: 'lab', xp: 25 },
          { title: 'Kubernetes architecture and attack surface', minutes: 45, type: 'read', xp: 20 },
          { title: 'RBAC in Kubernetes - roles and bindings lab', minutes: 60, type: 'lab', xp: 35 },
          { title: 'Amazon EKS or GKE security baseline', minutes: 45, type: 'lab', xp: 30 }
        ]
      }
    ]
  },
  {
    id: 'stage_3',
    title: 'Advanced Cloud Security',
    level: 'advanced',
    description: 'Move into offensive cloud testing, incident response, serverless, IaC, Zero Trust, and multi-cloud.',
    estimatedWeeks: 32,
    xpPool: 3500,
    unlockText: stageUnlockNarratives.stage_3,
    resources: [
      { label: 'Pacu - AWS Exploitation Framework', url: 'https://github.com/RhinoSecurityLabs/pacu' },
      { label: 'HackTricks Cloud', url: 'https://cloud.hacktricks.xyz' },
      { label: 'PMapper - IAM Privilege Escalation', url: 'https://github.com/nccgroup/PMapper' },
      { label: 'MITRE ATT&CK for Cloud', url: 'https://attack.mitre.org/matrices/enterprise/cloud' }
    ],
    topics: [
      {
        id: 'topic_3_1',
        title: 'Cloud Penetration Testing',
        description: 'Scope, recon, enumerate, exploit, and map privilege paths in cloud environments.',
        xpReward: 305,
        tasks: [
          { title: 'Legal and scoping requirements for cloud pentesting', minutes: 30, type: 'read', xp: 20 },
          { title: 'AWS penetration testing permission policy', minutes: 20, type: 'read', xp: 15 },
          { title: 'Recon with cloud-specific OSINT tools (GrayhatWarfare, Shodan)', minutes: 60, type: 'lab', xp: 40 },
          { title: 'S3 bucket enumeration and takeover techniques', minutes: 60, type: 'lab', xp: 45 },
          { title: 'IAM enumeration with Pacu framework', minutes: 75, type: 'lab', xp: 50 },
          { title: 'Metadata service exploitation (SSRF -> IMDS v1 attack)', minutes: 60, type: 'lab', xp: 50 },
          { title: 'CloudGoat - vulnerable by design AWS lab (Scenario 1-3)', minutes: 120, type: 'lab', xp: 60 },
          { title: 'Privilege escalation path mapping with PMapper', minutes: 60, type: 'lab', xp: 45 }
        ]
      },
      {
        id: 'topic_3_2',
        title: 'Threat Detection & Incident Response',
        description: 'Detect compromise, collect evidence, isolate incidents, and write root-cause reports.',
        xpReward: 275,
        tasks: [
          { title: 'AWS GuardDuty - AI-driven threat detection setup', minutes: 45, type: 'lab', xp: 30 },
          { title: 'Simulate and detect a credential compromise', minutes: 60, type: 'lab', xp: 50 },
          { title: 'Cloud IR playbooks - step-by-step response procedures', minutes: 45, type: 'read', xp: 25 },
          { title: 'Forensic evidence collection from cloud instances', minutes: 60, type: 'lab', xp: 45 },
          { title: 'Volatile memory acquisition from EC2 (Volatility)', minutes: 75, type: 'lab', xp: 50 },
          { title: 'Containment strategies - isolate, snapshot, revoke', minutes: 45, type: 'lab', xp: 35 },
          { title: 'Post-incident root cause analysis write-up', minutes: 60, type: 'project', xp: 40 }
        ]
      },
      {
        id: 'topic_3_3',
        title: 'Serverless & API Security',
        description: 'Secure Lambda, event-driven flows, API Gateway, and serverless attack paths.',
        xpReward: 185,
        tasks: [
          { title: 'Lambda function security - execution roles and code risks', minutes: 45, type: 'read', xp: 25 },
          { title: 'Event injection in serverless (SQLi via SNS/SQS events)', minutes: 60, type: 'lab', xp: 45 },
          { title: 'API Gateway security - auth, throttling, WAF integration', minutes: 45, type: 'lab', xp: 35 },
          { title: 'Attacking serverless with PurpleCloud labs', minutes: 90, type: 'lab', xp: 55 },
          { title: 'Function-as-a-Service (FaaS) cold start exploitation', minutes: 45, type: 'read', xp: 25 }
        ]
      },
      {
        id: 'topic_3_4',
        title: 'Infrastructure as Code (IaC) Security',
        description: 'Use Terraform, template review, scanning, drift detection, and secure CI/CD.',
        xpReward: 160,
        tasks: [
          { title: 'Terraform fundamentals for security practitioners', minutes: 60, type: 'lab', xp: 30 },
          { title: 'Scanning IaC with Checkov and tfsec', minutes: 45, type: 'lab', xp: 35 },
          { title: 'CloudFormation template security review', minutes: 45, type: 'lab', xp: 35 },
          { title: 'Drift detection - IaC vs live infrastructure', minutes: 30, type: 'read', xp: 20 },
          { title: 'Secure CI/CD pipeline design for IaC', minutes: 60, type: 'lab', xp: 40 }
        ]
      },
      {
        id: 'topic_3_5',
        title: 'Zero Trust Architecture',
        description: 'Design identity-first access, mTLS service meshes, and identity-aware proxy patterns.',
        xpReward: 140,
        tasks: [
          { title: 'Zero Trust principles and the BeyondCorp model', minutes: 40, type: 'read', xp: 25 },
          { title: 'Implementing Zero Trust in AWS with IAM + VPC', minutes: 60, type: 'lab', xp: 45 },
          { title: 'Service mesh security (Istio/Envoy mTLS)', minutes: 60, type: 'lab', xp: 45 },
          { title: 'Identity-aware proxy design patterns', minutes: 45, type: 'read', xp: 25 }
        ]
      },
      {
        id: 'topic_3_6',
        title: 'Multi-Cloud Security',
        description: 'Compare identity, CSPM, federation, and workload identity across AWS, Azure, and GCP.',
        xpReward: 130,
        tasks: [
          { title: 'Azure Active Directory (Entra ID) security fundamentals', minutes: 45, type: 'read', xp: 25 },
          { title: 'GCP IAM - service accounts and workload identity', minutes: 45, type: 'lab', xp: 35 },
          { title: 'CSPM tools - Prisma Cloud, Wiz, Orca overview', minutes: 40, type: 'read', xp: 25 },
          { title: 'Multi-cloud identity federation lab', minutes: 60, type: 'lab', xp: 45 }
        ]
      }
    ]
  },
  {
    id: 'stage_4',
    title: 'Master / Elite Level',
    level: 'master',
    description: 'Execute elite red team operations, architecture reviews, certification prep, CTI, and capstone work.',
    estimatedWeeks: 28,
    xpPool: 5000,
    unlockText: stageUnlockNarratives.stage_4,
    resources: [
      { label: 'AWS Security Specialty Exam Guide', url: 'https://aws.amazon.com/certification/certified-security-specialty' },
      { label: 'AWS Security Reference Architecture', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/security-reference-architecture' },
      { label: 'CCSP Study Guide (ISC2)', url: 'https://www.isc2.org/certifications/ccsp' },
      { label: 'Threat Modeling Manifesto', url: 'https://www.threatmodelingmanifesto.org' }
    ],
    topics: [
      {
        id: 'topic_4_1',
        title: 'Red Team Cloud Operations',
        description: 'Run full engagements, C2, exfiltration, living-off-the-land, and cross-account movement.',
        xpReward: 440,
        tasks: [
          { title: 'Full AWS red team engagement (CloudGoat Scenarios 4-8)', minutes: 180, type: 'lab', xp: 100 },
          { title: 'Building a cloud C2 (Command & Control) channel', minutes: 90, type: 'lab', xp: 80 },
          { title: 'Data exfiltration techniques from cloud storage', minutes: 75, type: 'lab', xp: 70 },
          { title: 'Living-off-the-land in cloud environments', minutes: 60, type: 'lab', xp: 60 },
          { title: 'Lateral movement across AWS accounts', minutes: 90, type: 'lab', xp: 80 },
          { title: 'Red team report writing for cloud engagements', minutes: 60, type: 'project', xp: 50 }
        ]
      },
      {
        id: 'topic_4_2',
        title: 'Cloud Security Architecture',
        description: 'Design landing zones, evaluate reference architectures, threat model, and critique real systems.',
        xpReward: 260,
        tasks: [
          { title: 'Design a secure AWS Landing Zone from scratch', minutes: 120, type: 'project', xp: 90 },
          { title: 'Security Reference Architecture review (AWS SRA)', minutes: 60, type: 'read', xp: 40 },
          { title: 'Threat modeling for cloud systems (STRIDE, PASTA)', minutes: 75, type: 'lab', xp: 60 },
          { title: 'Security architecture review - critique a real design', minutes: 90, type: 'project', xp: 70 }
        ]
      },
      {
        id: 'topic_4_3',
        title: 'Cloud Security Certifications Prep',
        description: 'Prepare for AWS Security Specialty, CCSP, Google PCSE, and timed practice exams.',
        xpReward: 240,
        tasks: [
          { title: 'AWS Certified Security - Specialty exam review', minutes: 120, type: 'study', xp: 60 },
          { title: 'CCSP (Certified Cloud Security Professional) domain map', minutes: 90, type: 'study', xp: 50 },
          { title: 'Google Professional Cloud Security Engineer study plan', minutes: 90, type: 'study', xp: 50 },
          { title: 'Practice exam - AWS Security Specialty (65 questions)', minutes: 90, type: 'quiz', xp: 80 }
        ]
      },
      {
        id: 'topic_4_4',
        title: 'Advanced Threat Intelligence',
        description: 'Map cloud TTPs, hunt in CloudTrail, write Sigma rules, and track adversaries.',
        xpReward: 220,
        tasks: [
          { title: 'CTI for cloud - tracking cloud-focused threat actors', minutes: 60, type: 'research', xp: 45 },
          { title: 'MITRE ATT&CK for Cloud - mapping TTPs', minutes: 60, type: 'lab', xp: 50 },
          { title: 'Sigma rules for cloud log detection', minutes: 75, type: 'lab', xp: 55 },
          { title: 'Threat hunting in CloudTrail with Athena', minutes: 90, type: 'lab', xp: 70 }
        ]
      },
      {
        id: 'topic_4_5',
        title: 'Capstone Project',
        description: 'Design, document, breach-test, defend, review, and present a complete cloud security program.',
        xpReward: 400,
        tasks: [
          { title: 'Design and defend a full cloud security program', minutes: 180, type: 'project', xp: 150 },
          { title: 'Write a Cloud Security Policy document', minutes: 90, type: 'project', xp: 80 },
          { title: 'Simulate a breach and run full IR lifecycle', minutes: 120, type: 'project', xp: 100 },
          { title: 'Peer review and present your architecture', minutes: 60, type: 'project', xp: 70 }
        ]
      }
    ]
  }
];

const oldMilestonesSeed: Omit<Milestone, 'is_unlocked' | 'unlocked_at' | 'is_hidden'>[] = [
  { id: 'first_task', title: 'First Blood', description: 'Complete 1 task.', icon: '🩸', condition_type: 'tasks_count', condition_value: 1 },
  { id: 'streak_3', title: 'Consistent', description: 'Maintain a 3-day streak.', icon: '🔥', condition_type: 'streak', condition_value: 3 },
  { id: 'streak_7', title: 'Dedicated', description: 'Maintain a 7-day streak.', icon: '💪', condition_type: 'streak', condition_value: 7 },
  { id: 'streak_30', title: 'Unstoppable', description: 'Maintain a 30-day streak.', icon: '⚡', condition_type: 'streak', condition_value: 30 },
  { id: 'streak_100', title: 'Legendary', description: 'Maintain a 100-day streak.', icon: '👑', condition_type: 'streak', condition_value: 100 },
  { id: 'xp_500', title: 'Power Surge', description: 'Earn 500 XP.', icon: '⚡', condition_type: 'xp_threshold', condition_value: 500 },
  { id: 'xp_2000', title: 'Rising Threat', description: 'Earn 2,000 XP.', icon: '🔰', condition_type: 'xp_threshold', condition_value: 2000 },
  { id: 'xp_5000', title: 'Cyber Warrior', description: 'Earn 5,000 XP.', icon: '⚔️', condition_type: 'xp_threshold', condition_value: 5000 },
  { id: 'xp_10000', title: 'Elite Operative', description: 'Earn 10,000 XP.', icon: '🎯', condition_type: 'xp_threshold', condition_value: 10000 },
  { id: 'stage1_done', title: 'Foundations Built', description: 'Complete Stage 1.', icon: '🏗️', condition_type: 'stage_complete', condition_value: 1 },
  { id: 'stage2_done', title: 'Threat Aware', description: 'Complete Stage 2.', icon: '🔍', condition_type: 'stage_complete', condition_value: 2 },
  { id: 'stage3_done', title: 'Advanced Operator', description: 'Complete Stage 3.', icon: '🛡️', condition_type: 'stage_complete', condition_value: 3 },
  { id: 'stage4_done', title: 'Cloud Security Master', description: 'Complete Stage 4.', icon: '💀', condition_type: 'stage_complete', condition_value: 4 },
  { id: 'tasks_50', title: 'Half Century', description: 'Complete 50 tasks.', icon: '🎯', condition_type: 'tasks_count', condition_value: 50 },
  { id: 'tasks_100', title: 'Centurion', description: 'Complete 100 tasks.', icon: '💯', condition_type: 'tasks_count', condition_value: 100 },
  { id: 'lab_10', title: 'Lab Rat', description: 'Complete 10 labs.', icon: '🧪', condition_type: 'lab_count', condition_value: 10 }
];

void oldMilestonesSeed;

export const milestonesSeed: Omit<Milestone, 'is_unlocked' | 'unlocked_at'>[] = [
  // STREAK MILESTONES
  { id: 'streak_3', title: 'Consistent', description: 'Maintain a 3-day streak.', icon: '🔥', condition_type: 'streak', condition_value: 3, is_hidden: 0 },
  { id: 'streak_7', title: 'One Week Strong', description: 'Maintain a 7-day streak.', icon: '💪', condition_type: 'streak', condition_value: 7, is_hidden: 0 },
  { id: 'streak_14', title: 'Two-Week Operator', description: 'Maintain a 14-day streak.', icon: '⚡', condition_type: 'streak', condition_value: 14, is_hidden: 0 },
  { id: 'streak_30', title: 'Unstoppable', description: 'Maintain a 30-day streak.', icon: '🚀', condition_type: 'streak', condition_value: 30, is_hidden: 0 },
  { id: 'streak_60', title: 'Iron Discipline', description: 'Maintain a 60-day streak.', icon: '🔩', condition_type: 'streak', condition_value: 60, is_hidden: 0 },
  { id: 'streak_100', title: 'Century Hacker', description: 'Maintain a 100-day streak.', icon: '💯', condition_type: 'streak', condition_value: 100, is_hidden: 0 },
  { id: 'streak_180', title: 'Half-Year Ghost', description: 'Maintain a 180-day streak.', icon: '👻', condition_type: 'streak', condition_value: 180, is_hidden: 0 },
  { id: 'streak_365', title: 'Full Year Operative', description: 'Maintain a 365-day streak.', icon: '👑', condition_type: 'streak', condition_value: 365, is_hidden: 0 },

  // XP MILESTONES
  { id: 'xp_100', title: 'Signal Acquired', description: 'Earn 100 XP.', icon: '📡', condition_type: 'xp_threshold', condition_value: 100, is_hidden: 0 },
  { id: 'xp_500', title: 'Power Surge', description: 'Earn 500 XP.', icon: '⚡', condition_type: 'xp_threshold', condition_value: 500, is_hidden: 0 },
  { id: 'xp_1000', title: 'Access Granted', description: 'Earn 1,000 XP.', icon: '🔓', condition_type: 'xp_threshold', condition_value: 1000, is_hidden: 0 },
  { id: 'xp_2500', title: 'Rising Threat', description: 'Earn 2,500 XP.', icon: '🔰', condition_type: 'xp_threshold', condition_value: 2500, is_hidden: 0 },
  { id: 'xp_5000', title: 'Cyber Warrior', description: 'Earn 5,000 XP.', icon: '⚔️', condition_type: 'xp_threshold', condition_value: 5000, is_hidden: 0 },
  { id: 'xp_7500', title: 'Shadow Operative', description: 'Earn 7,500 XP.', icon: '🕶️', condition_type: 'xp_threshold', condition_value: 7500, is_hidden: 0 },
  { id: 'xp_10000', title: 'Elite Operative', description: 'Earn 10,000 XP.', icon: '🎯', condition_type: 'xp_threshold', condition_value: 10000, is_hidden: 0 },
  { id: 'xp_11100', title: 'Full Clearance', description: 'Earn 11,100 XP.', icon: '🏴', condition_type: 'xp_threshold', condition_value: 11100, is_hidden: 0 },

  // TASK COUNT MILESTONES
  { id: 'first_task', title: 'First Blood', description: 'Complete 1 task.', icon: '🩸', condition_type: 'tasks_count', condition_value: 1, is_hidden: 0 },
  { id: 'tasks_10', title: 'Getting Started', description: 'Complete 10 tasks.', icon: '🌱', condition_type: 'tasks_count', condition_value: 10, is_hidden: 0 },
  { id: 'tasks_25', title: 'Quarter Century', description: 'Complete 25 tasks.', icon: '🎖️', condition_type: 'tasks_count', condition_value: 25, is_hidden: 0 },
  { id: 'tasks_50', title: 'Half Century', description: 'Complete 50 tasks.', icon: '🎯', condition_type: 'tasks_count', condition_value: 50, is_hidden: 0 },
  { id: 'tasks_100', title: 'Centurion', description: 'Complete 100 tasks.', icon: '💯', condition_type: 'tasks_count', condition_value: 100, is_hidden: 0 },
  { id: 'tasks_150', title: 'Relentless', description: 'Complete 150 tasks.', icon: '🔁', condition_type: 'tasks_count', condition_value: 150, is_hidden: 0 },

  // LAB MILESTONES
  { id: 'lab_1', title: 'Hands Dirty', description: 'Complete 1 lab.', icon: '🧤', condition_type: 'labs_count', condition_value: 1, is_hidden: 0 },
  { id: 'lab_5', title: 'Lab Rat', description: 'Complete 5 labs.', icon: '🐀', condition_type: 'labs_count', condition_value: 5, is_hidden: 0 },
  { id: 'lab_10', title: 'Experiment Mode', description: 'Complete 10 labs.', icon: '🧪', condition_type: 'labs_count', condition_value: 10, is_hidden: 0 },
  { id: 'lab_25', title: 'Field Operative', description: 'Complete 25 labs.', icon: '🛰️', condition_type: 'labs_count', condition_value: 25, is_hidden: 0 },
  { id: 'lab_50', title: 'Full Red Team', description: 'Complete 50 labs.', icon: '🔴', condition_type: 'labs_count', condition_value: 50, is_hidden: 0 },

  // STAGE COMPLETION MILESTONES
  { id: 'stage1_done', title: 'Foundations Built', description: 'Complete Stage 1.', icon: '🏗️', condition_type: 'stage_complete', condition_value: 1, is_hidden: 0 },
  { id: 'stage2_done', title: 'Threat Aware', description: 'Complete Stage 2.', icon: '🔍', condition_type: 'stage_complete', condition_value: 2, is_hidden: 0 },
  { id: 'stage3_done', title: 'Advanced Operator', description: 'Complete Stage 3.', icon: '🛡️', condition_type: 'stage_complete', condition_value: 3, is_hidden: 0 },
  { id: 'stage4_done', title: 'Cloud Security Master', description: 'Complete Stage 4.', icon: '💀', condition_type: 'stage_complete', condition_value: 4, is_hidden: 0 },

  // TYPING MILESTONES
  { id: 'type_first', title: 'Keyboard Warrior', description: 'Complete 1 typing session.', icon: '⌨️', condition_type: 'typing_sessions', condition_value: 1, is_hidden: 0 },
  { id: 'type_50wpm', title: 'Touch Typist', description: 'Reach 50 WPM.', icon: '🖐️', condition_type: 'typing_wpm', condition_value: 50, is_hidden: 0 },
  { id: 'type_70wpm', title: 'Speed Demon', description: 'Reach 70 WPM.', icon: '💨', condition_type: 'typing_wpm', condition_value: 70, is_hidden: 0 },
  { id: 'type_90wpm', title: 'Terminal Velocity', description: 'Reach 90 WPM.', icon: '🚄', condition_type: 'typing_wpm', condition_value: 90, is_hidden: 0 },
  { id: 'type_100wpm', title: '100 Club', description: 'Reach 100 WPM.', icon: '💎', condition_type: 'typing_wpm', condition_value: 100, is_hidden: 0 },
  { id: 'type_accuracy_99', title: 'Pixel Perfect', description: 'Reach 99% typing accuracy.', icon: '🎯', condition_type: 'typing_accuracy', condition_value: 99, is_hidden: 0 },
  { id: 'type_sessions_7', title: 'Daily Driller', description: 'Complete 7 typing sessions.', icon: '📆', condition_type: 'typing_sessions', condition_value: 7, is_hidden: 0 },
  { id: 'type_sessions_30', title: 'Finger Memory', description: 'Complete 30 typing sessions.', icon: '🧠', condition_type: 'typing_sessions', condition_value: 30, is_hidden: 0 },

  // HIDDEN / SECRET MILESTONES
  { id: 'early_bird', title: 'Early Bird', description: 'Complete a task before 8 AM.', icon: '🌅', condition_type: 'hidden_time', condition_value: 8, is_hidden: 1 },
  { id: 'night_owl', title: 'Night Owl', description: 'Complete a task between midnight and 4 AM.', icon: '🦉', condition_type: 'hidden_time', condition_value: 0, is_hidden: 1 },
  { id: 'speed_run', title: 'Speed Runner', description: 'Complete 5 tasks in a day.', icon: '⚡', condition_type: 'hidden_daily', condition_value: 5, is_hidden: 1 },
  { id: 'weekend_warrior', title: 'Weekend Warrior', description: 'Complete work on a weekend.', icon: '🏕️', condition_type: 'hidden_weekend', condition_value: 1, is_hidden: 1 },
  { id: 'comeback_kid', title: 'Comeback Kid', description: 'Return after 7 days away.', icon: '🔄', condition_type: 'hidden_comeback', condition_value: 7, is_hidden: 1 },
  { id: 'marathon', title: 'Marathon Session', description: 'Study for 180 minutes in a day.', icon: '🏃', condition_type: 'hidden_minutes', condition_value: 180, is_hidden: 1 },
  { id: 'polyglot', title: 'Multi-Cloud Mind', description: 'Study across three cloud domains.', icon: '☁️', condition_type: 'hidden_clouds', condition_value: 3, is_hidden: 1 }
];

export const domainMap: Record<string, string> = {
  topic_1_1: 'Compliance',
  topic_1_2: 'Network Security',
  topic_1_3: 'IAM & Identity',
  topic_1_4: 'Pentesting',
  topic_1_5: 'Threat Detection',
  topic_2_1: 'IAM & Identity',
  topic_2_2: 'Data Protection',
  topic_2_3: 'Network Security',
  topic_2_4: 'Threat Detection',
  topic_2_5: 'Compliance',
  topic_2_6: 'Network Security',
  topic_3_1: 'Pentesting',
  topic_3_2: 'Threat Detection',
  topic_3_3: 'Threat Detection',
  topic_3_4: 'Compliance',
  topic_3_5: 'IAM & Identity',
  topic_3_6: 'IAM & Identity',
  topic_4_1: 'Pentesting',
  topic_4_2: 'Compliance',
  topic_4_3: 'Compliance',
  topic_4_4: 'Threat Detection',
  topic_4_5: 'Compliance'
};
