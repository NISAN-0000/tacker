export interface CheatCommand {
  id: string;
  category: 'aws-cli' | 'gcp-cli' | 'azure-cli' | 'kubernetes' | 'docker' | 'nmap' | 'recon' | 'iac' | 'forensics';
  title: string;
  command: string;
  description: string;
  flags?: { flag: string; meaning: string }[];
  danger?: boolean;
}

export const cheatCommands: CheatCommand[] = [
  { id: 'aws_001', category: 'aws-cli', title: 'List all S3 buckets', command: 'aws s3 ls', description: 'List all S3 buckets in the current account and region.' },
  { id: 'aws_002', category: 'aws-cli', title: 'Get caller identity', command: 'aws sts get-caller-identity', description: 'Shows who you are — account ID, user/role ARN, and user ID. Run this first on any engagement.' },
  { id: 'aws_003', category: 'aws-cli', title: 'List IAM users', command: 'aws iam list-users --query "Users[].UserName" --output table', description: 'List all IAM users in the account.' },
  { id: 'aws_004', category: 'aws-cli', title: 'List attached user policies', command: 'aws iam list-attached-user-policies --user-name TARGET_USER', description: 'See what managed policies are attached to a specific IAM user.' },
  { id: 'aws_005', category: 'aws-cli', title: 'Enumerate IAM roles', command: 'aws iam list-roles --query "Roles[].RoleName" --output table', description: 'List all IAM roles. Look for overly permissive or strangely named roles.' },
  { id: 'aws_006', category: 'aws-cli', title: 'Check S3 bucket ACL', command: 'aws s3api get-bucket-acl --bucket BUCKET_NAME', description: 'Check if a bucket has public ACL grants. Look for AllUsers or AuthenticatedUsers in Grantee.' },
  { id: 'aws_007', category: 'aws-cli', title: 'Get bucket policy', command: 'aws s3api get-bucket-policy --bucket BUCKET_NAME', description: 'Retrieve the resource-based policy on an S3 bucket.' },
  { id: 'aws_008', category: 'aws-cli', title: 'Assume a role', command: 'aws sts assume-role --role-arn arn:aws:iam::ACCOUNT:role/ROLE_NAME --role-session-name mysession', description: 'Assume an IAM role and get temporary credentials. Export the returned keys as env vars.' },
  { id: 'aws_009', category: 'aws-cli', title: 'List CloudTrail trails', command: 'aws cloudtrail describe-trails', description: 'List all CloudTrail trails. Check if logging is enabled and if log file validation is on.' },
  { id: 'aws_010', category: 'aws-cli', title: 'Query CloudTrail events', command: 'aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=ConsoleLogin', description: 'Search CloudTrail for specific event types. Useful for detecting suspicious logins.' },
  { id: 'aws_011', category: 'aws-cli', title: 'List GuardDuty detectors', command: 'aws guardduty list-detectors', description: 'Check if GuardDuty is enabled. No detectors = no threat detection.' },
  { id: 'aws_012', category: 'aws-cli', title: 'List security groups', command: 'aws ec2 describe-security-groups --query "SecurityGroups[?IpPermissions[?IpRanges[?CidrIp==\\\'0.0.0.0/0\\\']]]"', description: 'Find security groups with rules open to the entire internet (0.0.0.0/0).' },
  { id: 'gcp_001', category: 'gcp-cli', title: 'Show active account', command: 'gcloud auth list --filter=status:ACTIVE --format="value(account)"', description: 'Print the active Google Cloud identity.' },
  { id: 'gcp_002', category: 'gcp-cli', title: 'List projects', command: 'gcloud projects list', description: 'List accessible GCP projects.' },
  { id: 'az_001', category: 'azure-cli', title: 'Show current account', command: 'az account show --output table', description: 'Confirm the active Azure subscription and tenant.' },
  { id: 'az_002', category: 'azure-cli', title: 'List role assignments', command: 'az role assignment list --all --output table', description: 'Review Azure RBAC role assignments.' },
  { id: 'k8s_001', category: 'kubernetes', title: 'Get all pods (all namespaces)', command: 'kubectl get pods --all-namespaces -o wide', description: 'List every pod across all namespaces with node placement info.' },
  { id: 'k8s_002', category: 'kubernetes', title: 'Check RBAC permissions', command: 'kubectl auth can-i --list --namespace default', description: 'List what actions your current service account can perform.' },
  { id: 'k8s_003', category: 'kubernetes', title: 'Get cluster roles', command: 'kubectl get clusterrolebindings -o json | jq \'.items[] | select(.subjects[]?.name=="default")\'', description: 'Find cluster role bindings assigned to the default service account — a common misconfiguration.' },
  { id: 'k8s_004', category: 'kubernetes', title: 'Check for privileged pods', command: 'kubectl get pods --all-namespaces -o json | jq \'.items[] | select(.spec.containers[].securityContext.privileged==true)\'', description: 'Find pods running in privileged mode — these can escape to the host.' },
  { id: 'k8s_005', category: 'kubernetes', title: 'Execute shell in pod', command: 'kubectl exec -it POD_NAME -- /bin/bash', description: 'Drop into an interactive shell inside a running container.', danger: true },
  { id: 'docker_001', category: 'docker', title: 'Scan image with Trivy', command: 'trivy image --severity HIGH,CRITICAL IMAGE_NAME:TAG', description: 'Scan a container image for HIGH and CRITICAL CVEs.' },
  { id: 'docker_002', category: 'docker', title: 'List running containers', command: 'docker ps --format "table {{.ID}}\\t{{.Image}}\\t{{.Status}}\\t{{.Ports}}"', description: 'List running containers with a clean table format.' },
  { id: 'docker_003', category: 'docker', title: 'Inspect container env vars', command: 'docker inspect CONTAINER_ID | jq \'.[0].Config.Env\'', description: 'Check environment variables — secrets are often leaked here.', danger: true },
  { id: 'nmap_001', category: 'nmap', title: 'SYN Scan (stealth)', command: 'nmap -sS -p 1-65535 -T4 TARGET_IP', description: 'TCP SYN scan across all ports. Fast and relatively stealthy.' },
  { id: 'nmap_002', category: 'nmap', title: 'Service + OS detection', command: 'nmap -sV -O -p 22,80,443,8080,8443 TARGET_IP', description: 'Detect running services and attempt OS fingerprinting on common ports.' },
  { id: 'nmap_003', category: 'nmap', title: 'Scan with NSE scripts', command: 'nmap --script vuln -p 80,443 TARGET_IP', description: 'Run vulnerability detection scripts from the NSE library.' },
  { id: 'recon_001', category: 'recon', title: 'Enumerate subdomains (amass)', command: 'amass enum -passive -d target.com -o subdomains.txt', description: 'Passive subdomain enumeration using multiple public sources.' },
  { id: 'recon_002', category: 'recon', title: 'Find exposed S3 buckets', command: 'python3 gray_hat_warfare.py --keyword target-company', description: 'Search GrayhatWarfare for publicly exposed S3 buckets belonging to a company.' },
  { id: 'recon_003', category: 'recon', title: 'DNS lookup chain', command: 'dig +trace target.com ANY', description: 'Trace the full DNS resolution path. Useful for finding delegated zones and misconfigurations.' },
  { id: 'iac_001', category: 'iac', title: 'Checkov scan', command: 'checkov -d . --framework terraform --output cli', description: 'Scan current directory Terraform files for security misconfigurations.' },
  { id: 'iac_002', category: 'iac', title: 'tfsec scan', command: 'tfsec . --minimum-severity HIGH', description: 'Scan Terraform for HIGH and CRITICAL issues.' },
  { id: 'iac_003', category: 'iac', title: 'Terraform plan', command: 'terraform plan -out=tfplan && terraform show -json tfplan | jq', description: 'Generate and inspect a Terraform plan in JSON format before applying.' },
  { id: 'for_001', category: 'forensics', title: 'Acquire EC2 memory (LiME)', command: 'sudo insmod lime.ko path=/tmp/memory.lime format=lime', description: 'Acquire a memory dump from a Linux EC2 instance using LiME kernel module.', danger: true },
  { id: 'for_002', category: 'forensics', title: 'Analyze memory with Volatility', command: 'vol.py -f memory.lime --profile=LinuxUbuntu_5_15 linux_pslist', description: 'List running processes from a Linux memory dump using Volatility.' },
  { id: 'for_003', category: 'forensics', title: 'Extract strings from binary', command: 'strings -n 8 suspicious_binary | grep -E "(http|aws|key|pass|token)"', description: 'Extract readable strings from a binary and filter for sensitive patterns.' }
];
