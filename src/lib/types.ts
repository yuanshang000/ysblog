export type NavbarNode = {
  uid: string;
  name: string;
  url: string;
  icon: string | null;
  sort: number;
  isJumpExternalUrl: number;
  children: NavbarNode[];
};
