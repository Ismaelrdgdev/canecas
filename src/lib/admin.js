// Perfil administrador configurado. Somente este e-mail tem acesso à
// página de gerenciamento dos usuários.
export const EMAIL_ADMINISTRADOR = 'irismael96@gmail.com';

export const ehAdministrador = (email) =>
  Boolean(email) && email.trim().toLowerCase() === EMAIL_ADMINISTRADOR;
