// Platform configuration constants
// These would normally come from environment variables
export const CONFIG = {
  PLATFORM_NAME: "Comet",
  APP_URL: "https://comet.com.br",
  API_BASE_URL: "https://zl0nkvorv5.execute-api.us-east-1.amazonaws.com/v1/admins/",
  PRIMARY_COLOR: "#2878f0",
  DARK_MODE_PRIMARY_COLOR: "#2878f0",
} as const;

// API endpoints
export const API_ENDPOINTS = {
  LOGIN: "login",
  HOME: "revenue/daily",
  PROFIT: "profit/daily",
  SELLER_RANK: "top-sellers",
  SIGNUPS: "signups",
  USERS: "users",
  TRANSFER_REQUESTS: "transfers-requests",
  APPROVE_TRANSFER: "approve-transfer-request",
  REFUSE_TRANSFER: "refuse-transfer-request",
  STANDBY_TRANSFER: "standby-transfer-request",
  VERIFY_STREAMER: "verify-streamer-withdraw",
  BLOCK_STREAMER: "block-streamer",
  UNBLOCK_STREAMER: "unblock-streamer",
  PAYOUTS: "payouts",
  AVAILABLE_AMOUNT: "available-amount",
  MAKE_PAYOUTS: "make-payouts",
  STREAMERS: "streamers",
  MEDS: "meds",
} as const;

// Gateway types enum
export const GATEWAY_TYPES = [
  "Pagarme",
  "Pagbank", 
  "PagarmePocket",
  "Efi",
  "Delbank",
  "Stripe",
  "BrasilBitcoin",
  "PicPay",
  "Comet",
  "InfoPago",
] as const;

// Fee duration enum
export const FEE_DURATION = [
  { label: "1 mês", value: 0 },
  { label: "6 meses", value: 1 },
  { label: "1 ano", value: 2 },
  { label: "2 anos", value: 3 },
] as const;

// Days enum for filtering
export const DAYS_OPTIONS = [
  { label: "Hoje", value: 0 },
  { label: "Ontem e hoje", value: 1 },
  { label: "Última semana", value: 7 },
  { label: "Última quinzena", value: 15 },
  { label: "Último mês", value: 30 },
  { label: "Últimos 3 meses", value: 90 },
] as const;

// Transaction status enum
export const TRANSACTION_STATUS: { [key: number]: string } = {
  0: "Criada",
  1: "Processando", 
  2: "Autorizada",
  3: "Aprovada",
  4: "Reembolsada",
  5: "Aguardando pagamento",
  6: "Aguardando estorno",
  7: "Cancelada",
  8: "Chargeback",
  9: "Analisando",
  10: "Pendente de Revisão",
  11: "Med"
};

// Enums below mirror comet-frontend (lib/types.ts, lib/carriers.ts and the Financeiro page).
export const SHIPMENT_STATUS: Record<number, string> = {
  0: "Criado",
  1: "Endereço validado",
  2: "Cotado",
  3: "Pré-postado",
  4: "Etiqueta gerada",
  5: "Postado",
  6: "Entregue",
  7: "Cancelado",
  8: "Em trânsito",
  9: "Saiu para entrega",
  10: "Devolvido",
  11: "Bloqueado"
};

export const CARRIERS: Record<number, string> = {
  0: "Correios",
  1: "Jadlog",
  2: "Azul Cargo",
  3: "Total Express",
  4: "Loggi"
};

// Gateways of Comet payments (Admins/payments). The list received was cut after PushInPay; others render as "Gateway N".
export const COMET_GATEWAYS: Record<number, string> = {
  0: "Woovi",
  1: "PushInPay"
};

export const PAYMENT_METHOD: Record<number, string> = {
  1: "Pix",
  2: "Cartão de crédito",
  3: "Boleto"
};

export const TRANSACTION_DIRECTION: Record<number, string> = {
  0: "Entrada",
  1: "Saída"
};

// Withdraw status enum (corrected)
export const WITHDRAW_STATUS: { [key: number]: string } = {
  0: "Pendente",
  1: "Transferido",
  2: "Falhou",
  3: "Processando", 
  4: "Cancelado",
  5: "Parcialmente Transferido",
  6: "Aguardando"
};

// Analysis result enum
export const ANALYSIS_RESULT: Record<number, string> = {
  0: "Pendente de Análise",
  1: "Aprovado",
  2: "Recusado",
  3: "Recusado por Fraude",
  4: "Automático",
  5: "Na Fila",
  6: "Em Espera"
};

// Analysis result filter options
export const ANALYSIS_RESULT_OPTIONS = [
  { label: "Aprovado", value: 1 },
  { label: "Recusado", value: 2 },
  { label: "Recusado por Fraude", value: 3 },
  { label: "Automático", value: 4 },
  { label: "Na Fila", value: 5 },
  { label: "Em Espera", value: 6 },
] as const;

export const DATE_RANGE: Record<number, string> = {
  0: "Hoje",
  1: "Últimos 7 Dias",
  2: "Últimos 30 Dias"
};

// Fee duration labels
export const FEE_DURATION_LABELS: Record<number, string> = {
  0: "1 Mês",
  1: "6 Meses",
  2: "1 Ano",
  3: "2 Anos"
};

// Search types for sellers
export const SELLER_SEARCH_TYPES = [
  { label: "E-mail do vendedor", value: 2 },
  { label: "Documento do vendedor", value: 3 },
  { label: "End2End", value: 4 },
] as const;

// Search types for transactions
export const TRANSACTION_SEARCH_TYPES = [
  { label: "ID do Gateway", value: 0 },
  { label: "E-mail do comprador", value: 1 },
  { label: "E-mail do vendedor", value: 2 },
  { label: "Documento do vendedor", value: 3 },
  { label: "End2End", value: 4 },
] as const;
