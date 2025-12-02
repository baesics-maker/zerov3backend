export interface UserTS {
  id?: string;
  role: UserRol;
  name: string;
  email: string;
  status?: UserStatus;
  password?: string;
}

export enum UserRol {
  ANY = "",
  Admin = "Admin",
  Asistente = "Asistente",
}

export enum UserStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  ANY = "",
}
