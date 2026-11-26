import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';

import { useAuth } from '@/providers/AuthProvider';

import {
  accountSchema,
  accountsSchema,
  summarySchema,
  transactionSchema,
  transactionListSchema,
  type AccountDTO,
  type ManualTransactionInput,
  type SummaryFilters,
  type TransactionDTO,
  type TransactionFilters,
  type TransactionPatch,
} from './contracts';
import { apiRequest, summaryQuery, transactionQuery } from './client';
import { toSummary, toTransaction } from './decode';

export function useAccounts() {
  const { token, baseUrl } = useAuth();
  return useQuery({
    queryKey: ['accounts'],
    queryFn: async (): Promise<AccountDTO[]> => {
      const data = await apiRequest({ path: '/api/accounts', token, baseUrl });
      return accountsSchema.parse(data);
    },
    enabled: Boolean(token),
  });
}

export function useCreateAccount() {
  const { token, baseUrl } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      bank: AccountDTO['bank'];
      last4: string;
      nickname: string;
      smsSenderIds?: string[];
    }): Promise<AccountDTO> => {
      const data = await apiRequest({
        path: '/api/accounts',
        token,
        baseUrl,
        method: 'POST',
        body: input,
      });
      return accountSchema.parse(data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });
}

export function useTransactions(filters: TransactionFilters) {
  const { token, baseUrl } = useAuth();
  return useInfiniteQuery({
    queryKey: ['transactions', filters],
    queryFn: async ({ pageParam }): Promise<{ items: TransactionDTO[]; nextCursor: string | null }> => {
      const query = transactionQuery(filters);
      const cursor = pageParam
        ? `${query ? '&' : '?'}cursor=${encodeURIComponent(pageParam)}`
        : '';
      const data = await apiRequest({
        path: `/api/transactions${query}${cursor}`,
        token,
        baseUrl,
      });
      const parsed = transactionListSchema.parse(data);
      return { items: parsed.items, nextCursor: parsed.nextCursor };
    },
    initialPageParam: '',
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(token),
  });
}

export function useSummary(filters: SummaryFilters) {
  const { token, baseUrl } = useAuth();
  return useQuery({
    queryKey: ['summary', filters],
    queryFn: async () => {
      const data = await apiRequest({
        path: `/api/transactions/summary${summaryQuery(filters)}`,
        token,
        baseUrl,
      });
      return toSummary(summarySchema.parse(data));
    },
    enabled: Boolean(token),
  });
}

export function useUpdateTransaction() {
  const { token, baseUrl } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: TransactionPatch;
    }): Promise<TransactionDTO> => {
      const data = await apiRequest({
        path: `/api/transactions/${id}`,
        token,
        baseUrl,
        method: 'PATCH',
        body: patch,
      });
      return transactionSchema.parse(data);
    },
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: ['transactions'] });
      const previous = queryClient.getQueriesData<InfiniteData<{ items: TransactionDTO[] }>>({
        queryKey: ['transactions'],
      });
      queryClient.setQueriesData<InfiniteData<{ items: TransactionDTO[] }>>(
        { queryKey: ['transactions'] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              items: page.items.map((item) =>
                item._id === id ? { ...item, ...patch } : item,
              ),
            })),
          };
        },
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      for (const [key, value] of context?.previous ?? []) {
        queryClient.setQueryData(key, value);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['transactions'] });
      void queryClient.invalidateQueries({ queryKey: ['summary'] });
    },
  });
}

export function useCreateTransaction() {
  const { token, baseUrl } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ManualTransactionInput) => {
      const data = await apiRequest({
        path: '/api/transactions',
        token,
        baseUrl,
        method: 'POST',
        body: input,
      });
      return toTransaction(transactionSchema.parse(data));
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['transactions'] });
      void queryClient.invalidateQueries({ queryKey: ['summary'] });
    },
  });
}
