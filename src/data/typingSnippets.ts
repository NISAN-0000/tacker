export interface TypingSnippet {
  id: string;
  category: 'commands' | 'concepts' | 'config' | 'code' | 'quotes';
  difficulty: 1 | 2 | 3;
  label: string;
  text: string;
}

export const typingSnippets: TypingSnippet[] = [
  { id: 'cmd_001', category: 'commands', difficulty: 1, label: 'List S3 Buckets', text: 'aws s3 ls --profile security-audit --region us-east-1' },
  { id: 'cmd_002', category: 'commands', difficulty: 1, label: 'Nmap SYN Scan', text: 'nmap -sS -O -p 1-65535 --open -T4 192.168.1.0/24' },
  {
    id: 'cmd_003',
    category: 'commands',
    difficulty: 2,
    label: 'Get IAM Policy Version',
    text: 'aws iam get-policy-version --policy-arn arn:aws:iam::aws:policy/AdministratorAccess --version-id v1'
  },
  {
    id: 'cmd_004',
    category: 'commands',
    difficulty: 2,
    label: 'kubectl - All Pods',
    text: 'kubectl get pods --all-namespaces -o wide --sort-by=.metadata.creationTimestamp'
  },
  {
    id: 'cmd_005',
    category: 'commands',
    difficulty: 2,
    label: 'CloudTrail Login Events',
    text: 'aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=ConsoleLogin --max-results 20'
  },
  {
    id: 'cmd_006',
    category: 'commands',
    difficulty: 2,
    label: 'Checkov Scan Terraform',
    text: 'checkov -d ./terraform --framework terraform --output cli --output-file-path results/'
  },
  {
    id: 'cmd_007',
    category: 'commands',
    difficulty: 3,
    label: 'STS Assume Role',
    text: 'aws sts assume-role --role-arn arn:aws:iam::123456789012:role/SecurityAuditRole --role-session-name AuditSession --duration-seconds 3600'
  },
  {
    id: 'cmd_008',
    category: 'commands',
    difficulty: 3,
    label: 'Trivy Scan Image',
    text: 'trivy image --severity HIGH,CRITICAL --format json --output trivy-report.json nginx:latest'
  },
  {
    id: 'cmd_009',
    category: 'commands',
    difficulty: 3,
    label: 'GuardDuty List Findings',
    text: 'aws guardduty list-findings --detector-id abc123 --finding-criteria \'{"Criterion":{"severity":{"Gte":7}}}\''
  },
  { id: 'cmd_010', category: 'commands', difficulty: 2, label: 'tfsec Scan', text: 'tfsec . --format json --out tfsec-results.json --minimum-severity HIGH' },

  {
    id: 'con_001',
    category: 'concepts',
    difficulty: 1,
    label: 'Shared Responsibility',
    text: 'AWS is responsible for security OF the cloud. You are responsible for security IN the cloud. Patch your OS, configure your firewalls, and manage your IAM policies.'
  },
  {
    id: 'con_002',
    category: 'concepts',
    difficulty: 1,
    label: 'Least Privilege',
    text: 'Every user, process, and service should have only the minimum permissions required to do its job. Never grant AdministratorAccess when ReadOnlyAccess will do.'
  },
  {
    id: 'con_003',
    category: 'concepts',
    difficulty: 2,
    label: 'SSRF in AWS',
    text: 'Server-Side Request Forgery forces the server to make requests to unintended locations. In AWS, SSRF can reach the metadata service at 169.254.169.254 and leak IAM credentials.'
  },
  {
    id: 'con_004',
    category: 'concepts',
    difficulty: 2,
    label: 'IAM Privilege Escalation',
    text: 'An attacker with iam:CreatePolicyVersion can attach a new policy version granting administrator access. Always audit who holds iam:PassRole, iam:CreateRole, and iam:AttachRolePolicy.'
  },
  {
    id: 'con_005',
    category: 'concepts',
    difficulty: 2,
    label: 'Zero Trust Core',
    text: 'Zero Trust means never trust, always verify. No user or service is trusted by default regardless of network location. Every request must be authenticated and authorized explicitly.'
  },
  {
    id: 'con_006',
    category: 'concepts',
    difficulty: 3,
    label: 'MITRE ATT&CK Cloud Initial Access',
    text: 'Cloud initial access techniques include valid accounts, phishing for cloud credentials, exploiting public-facing applications, and supply chain compromise. Monitor CloudTrail for unusual ConsoleLogin and AssumeRole events.'
  },
  {
    id: 'con_007',
    category: 'concepts',
    difficulty: 3,
    label: 'Container Escape',
    text: 'A container escape occurs when an attacker breaks out of the container namespace onto the host. Common vectors include privileged containers, mounted Docker socket, host network access, and unpatched kernel CVEs.'
  },

  {
    id: 'cfg_001',
    category: 'config',
    difficulty: 2,
    label: 'IAM Policy - Read-Only S3',
    text: '{ "Version": "2012-10-17", "Statement": [{ "Effect": "Allow", "Action": ["s3:GetObject", "s3:ListBucket"], "Resource": ["arn:aws:s3:::my-bucket", "arn:aws:s3:::my-bucket/*"] }] }'
  },
  {
    id: 'cfg_002',
    category: 'config',
    difficulty: 2,
    label: 'Secure Dockerfile',
    text: 'FROM python:3.11-slim\nRUN useradd -m appuser\nUSER appuser\nWORKDIR /app\nCOPY --chown=appuser:appuser . .\nRUN pip install --no-cache-dir -r requirements.txt\nEXPOSE 8080'
  },
  {
    id: 'cfg_003',
    category: 'config',
    difficulty: 3,
    label: 'K8s NetworkPolicy Deny All',
    text: 'apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: deny-all-ingress\nspec:\n  podSelector: {}\n  policyTypes:\n  - Ingress'
  },
  {
    id: 'cfg_004',
    category: 'config',
    difficulty: 3,
    label: 'Terraform Encrypted S3',
    text: 'resource "aws_s3_bucket_server_side_encryption_configuration" "example" {\n  bucket = aws_s3_bucket.main.id\n  rule {\n    apply_server_side_encryption_by_default {\n      sse_algorithm = "aws:kms"\n    }\n  }\n}'
  },

  {
    id: 'cod_001',
    category: 'code',
    difficulty: 2,
    label: 'Find Public S3 Buckets',
    text: 'import boto3\ns3 = boto3.client("s3")\nbuckets = s3.list_buckets()["Buckets"]\nfor bucket in buckets:\n    acl = s3.get_bucket_acl(Bucket=bucket["Name"])\n    for grant in acl["Grants"]:\n        if "AllUsers" in grant["Grantee"].get("URI", ""):\n            print(f"PUBLIC: {bucket[\'Name\']}")'
  },
  {
    id: 'cod_002',
    category: 'code',
    difficulty: 3,
    label: 'Find Admin IAM Users',
    text: 'import boto3\niam = boto3.client("iam")\nusers = iam.list_users()["Users"]\nfor user in users:\n    policies = iam.list_attached_user_policies(UserName=user["UserName"])["AttachedPolicies"]\n    for p in policies:\n        if "AdministratorAccess" in p["PolicyName"]:\n            print(f"ADMIN: {user[\'UserName\']}")'
  },

  {
    id: 'quo_001',
    category: 'quotes',
    difficulty: 1,
    label: 'Bruce Schneier',
    text: 'Security is not a product, but a process. It is more than designing strong encryption into a system; it is designing the entire system such that all security measures work together.'
  },
  {
    id: 'quo_002',
    category: 'quotes',
    difficulty: 1,
    label: 'Kevin Mitnick',
    text: 'Companies spend millions of dollars on firewalls and encryption and it is money wasted, because none of these measures address the weakest link in the security chain: the people who use them.'
  },
  {
    id: 'quo_003',
    category: 'quotes',
    difficulty: 2,
    label: 'Sun Tzu Applied',
    text: 'Know the enemy and know yourself and you need not fear the result of a hundred battles. Know every attack vector against your cloud, and know every control you have deployed to defend it.'
  },
  {
    id: 'quo_004',
    category: 'quotes',
    difficulty: 1,
    label: 'Hacker Maxim',
    text: 'The quieter you become, the more you are able to hear. Study the logs, trace the paths, and the system will reveal its secrets to you.'
  }
];

export const snippetsByCategory = (category: string) => typingSnippets.filter((snippet) => snippet.category === category);

export const randomSnippet = (category?: string) => {
  const pool = category ? snippetsByCategory(category) : typingSnippets;
  return pool[Math.floor(Math.random() * pool.length)];
};
