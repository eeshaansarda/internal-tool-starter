'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { PRIORITIES, PRIORITY_LABELS, requestInputSchema, type RequestInput } from '../schema'
import { createRequestAction } from '../actions'

export function RequestForm(): React.JSX.Element {
  const router = useRouter()
  const [failure, setFailure] = useState<string | null>(null)
  const form = useForm<RequestInput>({
    resolver: zodResolver(requestInputSchema),
    defaultValues: { title: '', description: '', priority: 'normal' }
  })
  const { errors, isSubmitting } = form.formState

  async function submit(values: RequestInput): Promise<void> {
    setFailure(null)
    try {
      const { id } = await createRequestAction(values)
      router.push(`/requests/${String(id)}`)
    } catch {
      setFailure('The request was not saved. Check your permissions and try again.')
    }
  }

  return (
    <form
      className="flex max-w-xl flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        void form.handleSubmit(submit)(event)
      }}
    >
      <div className="flex flex-col gap-1">
        <Label htmlFor="title">Title</Label>
        <Input id="title" aria-invalid={Boolean(errors.title)} {...form.register('title')} />
        {errors.title ? (
          <p className="text-xs text-destructive" role="alert">
            {errors.title.message}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          aria-invalid={Boolean(errors.description)}
          {...form.register('description')}
        />
        {errors.description ? (
          <p className="text-xs text-destructive" role="alert">
            {errors.description.message}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="priority">Priority</Label>
        <Select id="priority" className="w-40" {...form.register('priority')}>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </Select>
      </div>
      {failure ? (
        <p className="text-sm text-destructive" role="alert">
          {failure}
        </p>
      ) : null}
      <div>
        <Button type="submit" disabled={isSubmitting}>
          Create request
        </Button>
      </div>
    </form>
  )
}
