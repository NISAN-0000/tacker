export const securityTips = [
  { id: 1, category: 'IAM', tip: 'Never use your AWS root account for daily tasks. Create an IAM admin user and lock the root credentials away.', icon: '🔑' },
  { id: 2, category: 'IAM', tip: 'Rotate IAM access keys every 90 days. Keys that never rotate are a ticking time bomb.', icon: '🔄' },
  { id: 3, category: 'IAM', tip: 'Use IAM roles for EC2 instances instead of storing access keys on the instance. Instance metadata delivers temporary credentials automatically.', icon: '🤖' },
  { id: 4, category: 'S3', tip: 'Enable S3 Block Public Access at the account level — it overrides any bucket or object-level ACL that would make data public.', icon: '🪣' },
  { id: 5, category: 'S3', tip: 'Enable S3 versioning on critical buckets. Ransomware that deletes your files cannot delete version history.', icon: '📂' },
  { id: 6, category: 'Network', tip: 'Security Groups are stateful — return traffic is automatically allowed. NACLs are stateless — you must explicitly allow both inbound and outbound.', icon: '🌐' },
  { id: 7, category: 'Network', tip: 'Never allow 0.0.0.0/0 on SSH (port 22) in a Security Group. Use a bastion host or AWS Systems Manager Session Manager instead.', icon: '🚪' },
  { id: 8, category: 'Logging', tip: 'CloudTrail logs API calls but NOT data-plane events by default. Enable S3 data events and Lambda invoke logging separately if you need them.', icon: '📋' },
  { id: 9, category: 'Logging', tip: 'Enable CloudTrail log file validation. This uses SHA-256 hashing to prove logs have not been tampered with after delivery.', icon: '🔏' },
  { id: 10, category: 'Encryption', tip: 'AWS KMS keys have a key policy separate from IAM. Even an IAM admin cannot use a KMS key unless the key policy allows it.', icon: '🔐' },
  { id: 11, category: 'Encryption', tip: 'Never hardcode secrets in Lambda environment variables in plain text. Use Secrets Manager or SSM Parameter Store with encryption.', icon: '🤫' },
  { id: 12, category: 'Containers', tip: 'Never run containers as root. Add USER appuser to your Dockerfile and your attack surface shrinks dramatically.', icon: '🐳' },
  { id: 13, category: 'Containers', tip: 'Scan your container images in CI before pushing to ECR. A vulnerability caught at build time costs nothing. One in production costs everything.', icon: '🔬' },
  { id: 14, category: 'Pentesting', tip: 'Before testing any AWS environment, confirm in writing that you have authorization. AWS requires customers to get permission before testing even their own accounts for certain services.', icon: '📝' },
  { id: 15, category: 'Pentesting', tip: 'The AWS metadata endpoint at 169.254.169.254 returns IAM credentials for the instance role. Always check if IMDS v1 is enabled — it requires no authentication.', icon: '🕵️' },
  { id: 16, category: 'Zero Trust', tip: 'Treat every internal service call as potentially hostile. Mutual TLS (mTLS) between microservices ensures both sides authenticate each request.', icon: '🤝' },
  { id: 17, category: 'Compliance', tip: 'CIS AWS Foundations Benchmark Level 1 has 29 controls. You can automate checking all of them with AWS Security Hub in under 10 minutes.', icon: '📊' },
  { id: 18, category: 'Incident Response', tip: 'The first step in cloud IR is NOT remediation. It is containment — isolate the resource, revoke the credentials, snapshot the disk. Preserve evidence before you destroy it.', icon: '🚨' },
  { id: 19, category: 'Incident Response', tip: 'Create IR runbooks before you need them. A team reading documentation for the first time during an active breach loses critical response time.', icon: '📖' },
  { id: 20, category: 'IAM', tip: 'Service Control Policies in AWS Organizations are guardrails, not grants. They can only restrict — they never grant permissions on their own.', icon: '🏢' },
  { id: 21, category: 'Kubernetes', tip: 'The default service account in Kubernetes is automatically mounted into every pod. If your app does not need to call the Kubernetes API, disable this with automountServiceAccountToken: false.', icon: '☸️' },
  { id: 22, category: 'Kubernetes', tip: 'Network Policies in Kubernetes are deny-by-default only if at least one NetworkPolicy selects a pod. With no policies, all traffic flows freely.', icon: '🕸️' },
  { id: 23, category: 'General', tip: 'Threat modeling is not a one-time activity. Run STRIDE or PASTA every time your architecture changes significantly.', icon: '🎯' },
  { id: 24, category: 'General', tip: 'Defense in depth means assuming every layer will be breached. Design each layer as if all outer layers have already failed.', icon: '🛡️' },
  { id: 25, category: 'Recon', tip: 'Before an attacker reaches your cloud console, they have already searched GitHub, Shodan, GrayhatWarfare, and certificate transparency logs for your infrastructure. Do the same search on yourself first.', icon: '🔭' },
  { id: 26, category: 'S3', tip: 'MFA Delete on S3 requires MFA to delete object versions or suspend versioning. Even if an attacker compromises your access keys, they cannot permanently delete data.', icon: '🗑️' },
  { id: 27, category: 'Network', tip: 'VPC Flow Logs capture metadata about traffic — source IP, destination, port, accepted or rejected — but not the packet contents. Useful for forensics, not deep inspection.', icon: '📡' },
  { id: 28, category: 'Encryption', tip: 'TLS 1.0 and 1.1 are deprecated and vulnerable to POODLE and BEAST attacks. Enforce TLS 1.2 minimum on all your load balancers and API endpoints.', icon: '🔒' },
  { id: 29, category: 'IAM', tip: 'The iam:PassRole permission is one of the most dangerous in AWS. It lets a user assign a role to a service — potentially granting that service more power than the user themselves has.', icon: '⚠️' },
  { id: 30, category: 'Logging', tip: 'AWS Config records the state of your resources over time. If a security group was misconfigured last Tuesday at 3pm, Config can show you exactly what it looked like and who changed it.', icon: '📸' }
];

export function getTodaysTip() {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  return securityTips[dayOfYear % securityTips.length];
}
