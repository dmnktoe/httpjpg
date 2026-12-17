let currentPathname = "/";

export function setMockPathname(pathname: string): void {
  currentPathname = pathname;
}

export function usePathname(): string {
  return currentPathname;
}
