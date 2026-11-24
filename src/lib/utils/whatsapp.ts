import { formatFCFA } from './currency';
import { formatDate } from './date';

interface WhatsAppReminderParams {
  clientName: string;
  clientPhone: string;
  documentNumber: string;
  remainingBalance: number;
  totalTTC: number;
  dueDate: string;
  shareToken: string;
  companyName: string;
  airtelMoney?: string | null;
  moovMoney?: string | null;
  baseUrl?: string;
}

/**
 * Génère un lien de relance WhatsApp direct avec un message poli et complet
 */
export function generateWhatsAppReminderUrl({
  clientName,
  clientPhone,
  documentNumber,
  remainingBalance,
  totalTTC,
  dueDate,
  shareToken,
  companyName,
  airtelMoney,
  moovMoney,
  baseUrl = 'http://localhost:3000',
}: WhatsAppReminderParams): string {
  // Normalisation du numéro de téléphone gabonais (doit commencer par 241)
  const digits = clientPhone.replace(/[^0-9]/g, '');
  let phone = digits;
  if (digits.startsWith('0') && digits.length === 9) {
    phone = '241' + digits.slice(1);
  } else if (!digits.startsWith('241') && digits.length === 8) {
    phone = '241' + digits;
  }

  const link = `${baseUrl}/d/${shareToken}`;

  let paymentDetails = '';
  if (airtelMoney || moovMoney) {
    paymentDetails = '\n\nRèglement possible par Mobile Money :';
    if (airtelMoney) paymentDetails += `\n- Airtel Money : ${airtelMoney}`;
    if (moovMoney) paymentDetails += `\n- Moov Money : ${moovMoney}`;
  }

  const message = `Bonjour ${clientName},

Sauf erreur de notre part, nous vous informons que le document de gestion ${documentNumber} émis par ${companyName} présente un solde restant de ${formatFCFA(remainingBalance)} (Montant initial : ${formatFCFA(totalTTC)}).

Échéance : ${formatDate(dueDate)}

Vous pouvez consulter votre document en ligne ici :
${link}${paymentDetails}

Nous restons à votre entière disposition.
Cordialement,
${companyName}`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
