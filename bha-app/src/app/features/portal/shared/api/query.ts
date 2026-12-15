import { useMutation, useQueryClient } from '@tanstack/react-query'

export function usePortalMutation<Input, Output>(
  mutate: (input: Input) => Promise<Output>,
  affected: readonly string[],
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: mutate,
    onSuccess: () => Promise.all(affected.map(key => client.invalidateQueries({ queryKey: [key] }))),
  })
}

export function usePortalArgsMutation<Args extends unknown[], Output>(
  mutate: (...args: Args) => Promise<Output>,
  affected: readonly string[],
) {
  return usePortalMutation((args: Args) => mutate(...args), affected)
}
