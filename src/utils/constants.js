export const PRIORITY_COLORS = {
  High: 'text-[#B3261E]',
  Medium: 'text-[#8C5A00]',
  Low: 'text-[#1F6E4A]',
};

export const STATUS_COLORS = {
  Pending: 'bg-[#C9C9EF] text-[#073B3B]',
  'In Progress': 'bg-[#A9DDD6] text-[#073B3B]',
  'In Review': 'bg-[#F2BFC8] text-[#073B3B]',
  Completed: 'bg-[#D8EFB7] text-[#073B3B]',
  Overdue: 'bg-[#F2BFC8] text-[#B3261E]',
};

export const MOCK_PROJECTS = [
  { id: 1, name: 'Auth Core Migration', manager: 'Adithya Rao', status: 'In Progress', progress: 68, deadline: 'Dec 15, 2026', team: 4, description: 'Migrate legacy auth to OAuth2 with token refresh.' },
  { id: 2, name: 'Payment Gateway v3', manager: 'Adithya Rao', status: 'In Progress', progress: 45, deadline: 'Jan 10, 2027', team: 3, description: 'Upgrade Stripe integration to v3 API with idempotent retries.' },
  { id: 3, name: 'Realtime Telemetry UI', manager: 'Adithya Rao', status: 'Planning', progress: 20, deadline: 'Feb 01, 2027', team: 5, description: 'WebSocket-based live dashboard for system metrics.' },
  { id: 4, name: 'GraphQL Federation', manager: 'Adithya Rao', status: 'Completed', progress: 100, deadline: 'Nov 30, 2026', team: 3, description: 'Schema stitching across microservices.' },
  { id: 5, name: 'CI/CD Pipeline Runner', manager: 'Adithya Rao', status: 'In Progress', progress: 55, deadline: 'Dec 20, 2026', team: 2, description: 'Docker-based pipeline with layer caching.' },
];

export const MOCK_TASKS = [
  { id: 'TSK-001', title: 'Refactor OAuth2 token refresh', project: 'Auth Core Migration', priority: 'High', status: 'In Progress', due: 'Dec 04, 2026', assignee: 'Adithya Rao' },
  { id: 'TSK-002', title: 'Idempotent webhook retry queue', project: 'Payment Gateway v3', priority: 'High', status: 'Overdue', due: 'Dec 01, 2026', assignee: 'Adithya Rao' },
  { id: 'TSK-003', title: 'Add WebSocket reconnect backoff', project: 'Realtime Telemetry UI', priority: 'Medium', status: 'Pending', due: 'Dec 06, 2026', assignee: 'Adithya Rao' },
  { id: 'TSK-004', title: 'Schema stitching unit tests', project: 'GraphQL Federation', priority: 'Low', status: 'Completed', due: 'Dec 03, 2026', assignee: 'Adithya Rao' },
  { id: 'TSK-005', title: 'Docker layer cache optimization', project: 'CI/CD Pipeline Runner', priority: 'Medium', status: 'In Progress', due: 'Dec 09, 2026', assignee: 'Adithya Rao' },
  { id: 'TSK-006', title: 'Stripe v3 payout audit log', project: 'Payment Gateway v3', priority: 'High', status: 'In Review', due: 'Dec 12, 2026', assignee: 'Adithya Rao' },
  { id: 'TSK-007', title: 'JWT blacklist Redis cache', project: 'Auth Core Migration', priority: 'Medium', status: 'Pending', due: 'Dec 18, 2026', assignee: 'Adithya Rao' },
  { id: 'TSK-008', title: 'Grafana dashboard integration', project: 'Realtime Telemetry UI', priority: 'Low', status: 'Pending', due: 'Jan 05, 2027', assignee: 'Adithya Rao' },
];

export const MOCK_USERS = [
  { id: 1, name: 'Ananya Sharma', email: 'admin@visualtech.io', role: 'Super Admin', employee_id: 'EMP-001', status: 'Active', twoFA: true, lastActive: '2 min ago', profile_image: 'https://lh3.googleusercontent.com/aida/ALJJyrDqBsHxgKUZJ-wT5MNIHg4ukWJDPO4pLmopFkaXRpZIWtfOF6JtC1u_ecGXuoJcm1MeNXnHTSHoM5qCP6e4WtoaaiJRhrrRz1kygcc6GWokW0nCEL8yF8HzGnaUK1a0mJ2Xh4jN8NChtC4YiQY_AhZHeKTOdL_vXsWBRKG1wFFoQvb2Gm3yn_tG6ZHGYhKLHDY2si-lT9sBWlmMbTrq0AWR_Ui5F680tUl14VjRjneO7jFA4fC6_1-N' },
  { id: 2, name: 'Adithya Rao', email: 'pm@visualtech.io', role: 'Project Manager', employee_id: 'EMP-014', status: 'Active', twoFA: true, lastActive: '15 min ago', profile_image: 'https://lh3.googleusercontent.com/aida/ALJJyrAk6lRuEsqtrTlGn3msJZtbdwqZUzYP4OfQCF_O5mdKFeQd-mmNMFvBiBADrl5BuBiaOLEt71KUusJm0X2g_4qOUYev8ZOYjUbO0cgUyzzcLp65pOF11-Pmgj9g7sai3K4RsU3fPSWXk3P9z4y7lkDeoa4AwMaXrfNvIwDcUm1etcLa8iL6Yrl9BiMWnpCRRq8prsVp48OY3vtotse-qwBZuRMh2j4i8TsvUFqCQSvLxMmAzjNloyqZ' },
  { id: 3, name: 'Riya Menon', email: 'developer@visualtech.io', role: 'Developer', employee_id: 'EMP-021', status: 'Active', twoFA: false, lastActive: '1 hr ago', profile_image: 'https://lh3.googleusercontent.com/aida/ALJJyrBZ8of65lnyws285FhWjcsIcN6VtiY8PfOpXqgCvv598TeHP_UDGxhFzMxR0PfFIol3cMiA1_40Rmd5zuS6aEgNFAVdKcPMwD457DpUCYaLVot_SG3df7RNyR3oIszcv9KAKnNhM5u00UOQCHFokYEMgJT21b1rIiAdiMlguFFzOWB3yA-E4PRE-I8BNdjM_gW3v2tk0_3oyWUrE7wB2xoV6cd54AScSv1Zme8D8Y8o3OmyLcl4hJCm' },
  { id: 4, name: 'Karan Patel', email: 'karan@visualtech.io', role: 'Developer', employee_id: 'EMP-022', status: 'Active', twoFA: true, lastActive: '3 hr ago', profile_image: 'https://lh3.googleusercontent.com/aida/ALJJyrBZ8of65lnyws285FhWjcsIcN6VtiY8PfOpXqgCvv598TeHP_UDGxhFzMxR0PfFIol3cMiA1_40Rmd5zuS6aEgNFAVdKcPMwD457DpUCYaLVot_SG3df7RNyR3oIszcv9KAKnNhM5u00UOQCHFokYEMgJT21b1rIiAdiMlguFFzOWB3yA-E4PRE-I8BNdjM_gW3v2tk0_3oyWUrE7wB2xoV6cd54AScSv1Zme8D8Y8o3OmyLcl4hJCm' },
  { id: 5, name: 'Priya Nair', email: 'priya@visualtech.io', role: 'Developer', employee_id: 'EMP-023', status: 'Inactive', twoFA: false, lastActive: '2 days ago', profile_image: 'https://lh3.googleusercontent.com/aida/ALJJyrBZ8of65lnyws285FhWjcsIcN6VtiY8PfOpXqgCvv598TeHP_UDGxhFzMxR0PfFIol3cMiA1_40Rmd5zuS6aEgNFAVdKcPMwD457DpUCYaLVot_SG3df7RNyR3oIszcv9KAKnNhM5u00UOQCHFokYEMgJT21b1rIiAdiMlguFFzOWB3yA-E4PRE-I8BNdjM_gW3v2tk0_3oyWUrE7wB2xoV6cd54AScSv1Zme8D8Y8o3OmyLcl4hJCm' },
];

export const MOCK_ACTIVITY = [
  { id: 1, user: 'Ananya Sharma', action: 'Created project', entity: 'Auth Core Migration', time: '2 min ago', type: 'project' },
  { id: 2, user: 'Adithya Rao', action: 'Assigned task', entity: 'TSK-001 to Riya Menon', time: '15 min ago', type: 'task' },
  { id: 3, user: 'Riya Menon', action: 'Updated task status', entity: 'TSK-002 → In Review', time: '1 hr ago', type: 'task' },
  { id: 4, user: 'Ananya Sharma', action: 'Changed role', entity: 'Karan Patel → Developer', time: '3 hr ago', type: 'user' },
  { id: 5, user: 'Adithya Rao', action: 'Created milestone', entity: 'Q4 Release – Auth Core', time: '5 hr ago', type: 'milestone' },
  { id: 6, user: 'Riya Menon', action: 'Logged in', entity: 'developer@visualtech.io', time: '1 day ago', type: 'auth' },
];

export const MOCK_MILESTONES = [
  { id: 1, title: 'Q4 Release – Auth Core', project: 'Auth Core Migration', target: 'Dec 15, 2026', status: 'In Progress', progress: 68 },
  { id: 2, title: 'Payment Gateway Beta', project: 'Payment Gateway v3', target: 'Jan 10, 2027', status: 'In Progress', progress: 45 },
  { id: 3, title: 'Telemetry MVP', project: 'Realtime Telemetry UI', target: 'Feb 01, 2027', status: 'Planning', progress: 20 },
  { id: 4, title: 'GraphQL v1 Launch', project: 'GraphQL Federation', target: 'Nov 30, 2026', status: 'Completed', progress: 100 },
];
