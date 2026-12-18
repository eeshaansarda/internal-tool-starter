export async function actAs(email: string, options: { verified?: boolean } = {}): Promise<void> {
  const params = new URLSearchParams({ email, name: email.split('@', 1)[0] ?? email })
  if (options.verified === false) params.set('verified', 'false')
  await fetch(`http://localhost:4011/?${params.toString()}`)
}
