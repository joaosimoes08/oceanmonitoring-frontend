export type Roles = "operator" | "admin" | "investigator" | string;

declare global {
  interface CustomJwtSessionClaims {
    metadata: {
      role?: Roles;
    };
  }
}
