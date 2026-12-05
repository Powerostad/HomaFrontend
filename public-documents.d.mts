export function documentRoute(pathname: string):
  | { status: 200; path: string; public: boolean }
  | { status: 308; location: string }
  | { status: 404 };
