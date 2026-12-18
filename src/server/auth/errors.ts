export class UnauthorizedError extends Error {
  constructor() {
    super('Sign in to continue.')
    this.name = 'UnauthorizedError'
  }
}

export class ForbiddenError extends Error {
  constructor(permission: string) {
    super(`Your account does not have the ${permission} permission. Ask an admin for a role.`)
    this.name = 'ForbiddenError'
  }
}
