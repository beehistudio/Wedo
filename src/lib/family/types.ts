export const CATEGORY_COLORS = [
  "#3f6f58",
  "#c56a45",
  "#3d6a86",
  "#8a6244",
  "#6d5b7b",
  "#4e7a62",
  "#a15d4a",
  "#5c6b4a",
] as const;

export const REACTIONS = ["❤️", "👍", "😄", "🎉", "🙏", "💪"] as const;

export type Visibility = "public" | "private" | "limited";
export type Role = "leader" | "deputy" | "member";
export type RangeKey = "day" | "week" | "month" | "quarter" | "all";

export type DeputyPerms = {
  deleteOthers: boolean;
  deleteHistory: boolean;
  manageCategories: boolean;
  lockMembers: boolean;
  seeStats: boolean;
  seeRanking: boolean;
  seeOthers: boolean;
  canAssign: boolean;
  seeLimited: boolean;
  approveMembers: boolean;
  seeHistory: boolean;
};

export type GroupSettings = {
  membersSeeStats: boolean;
  membersSeeRanking: boolean;
  membersSeeOthers: boolean;
  membersCanAssign: boolean;
  membersSeeLimited: boolean;
  announceJoins: boolean;
  membersCanDeleteOwnHistory: boolean;
};

export type JoinPolicy = "open" | "approval";

export type HistoryVisibility = "everyone" | "limited" | "hidden";

export type Profile = {
  userId: string;
  displayName: string;
  accountName: string;
  role: Role;
  disabled: boolean;
  houseId: number;
  perms: DeputyPerms;
  avatar: string | null;
  notifyJoins: boolean;
  historyVisibility: HistoryVisibility;
  historyViewerIds: string[];
  createdAt: string;
};

export type MemberFile = {
  userId: string;
  displayName: string;
  role: Role;
  disabled: boolean;
  accountName: string;
  historyAllowed: boolean;
  doneCount: number;
  todos: Todo[];
};

export type GroupCard = {
  id: number;
  name: string;
  code: string;
  avatar: string | null;
  role: Role;
  unread: number;
  joinedAt: string;
  pending: boolean;
};

export type Category = {
  id: number;
  name: string;
  color: string;
  createdBy: string;
};

export type Reaction = {
  emoji: string;
  userId: string;
};

export type Todo = {
  id: number;
  userId: string;
  authorName: string;
  title: string;
  body: string;
  categoryId: number | null;
  categoryName: string | null;
  categoryColor: string | null;
  visibility: Visibility;
  done: boolean;
  dueAt: string | null;
  dueTime: string | null;
  image: string | null;
  commentCount: number;
  assignAll: boolean;
  assigneeIds: string[];
  audienceIds: string[];
  completedAt: string | null;
  createdAt: string;
  reactions: Reaction[];
};

export type Comment = {
  id: number;
  todoId: number;
  userId: string;
  authorName: string;
  body: string;
  image: string | null;
  createdAt: string;
};

export type Notice = {
  id: number;
  kind: string;
  title: string;
  body: string;
  todoId: number | null;
  read: boolean;
  createdAt: string;
  cleared: boolean;
  image: string | null;
  houseId: number | null;
};

export type HouseInfo = {
  name: string;
  code: string;
  revision: number;
  settings: GroupSettings;
  joinPolicy: JoinPolicy;
  theme: string | null;
  avatar: string | null;
};

export type JoinRequest = {
  id: number;
  userId: string;
  displayName: string;
  createdAt: string;
  message: string;
  image: string | null;
};

export type PendingJoin = {
  id: number;
  name: string;
  code: string;
  message: string;
};

export type HomeData = {
  locked: boolean;
  needsGroup: boolean;
  pendingJoin: PendingJoin | null;
  joinRequests: JoinRequest[];
  groups: GroupCard[];
  me: Profile;
  house: HouseInfo;
  vapidPublicKey: string | null;
  members: Profile[];
  categories: Category[];
  todos: Todo[];
  notices: Notice[];
};

export type TodoDraft = {
  title: string;
  body: string;
  categoryId: number | null;
  visibility: Visibility;
  dueAt: string | null;
  dueTime: string | null;
  image: string | null;
  assignAll: boolean;
  assigneeIds: string[];
  audienceIds: string[];
};

export type OutboxOp =
  | { kind: "create"; tempId: number; payload: TodoDraft }
  | { kind: "update"; id: number; payload: TodoDraft }
  | { kind: "toggle"; id: number }
  | { kind: "delete"; id: number }
  | { kind: "react"; id: number; emoji: string }
  | { kind: "mark-read" };
