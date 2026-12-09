import React from 'react'
import type { DonationSetting, SiteSetting } from '@/payload-types'
import { AppIcon } from '@/components/Icons/AppIcon'
import { CopyFieldButton } from '@/components/ui/CopyFieldButton'

export const ManualDonationChannels: React.FC<{
  donationSettings?: DonationSetting | null
  siteSettings?: SiteSetting | null
}> = ({ donationSettings, siteSettings }) => {
  const paypal = donationSettings?.paypal
  const worldRemit = donationSettings?.worldRemit
  const momo = donationSettings?.mobileMoney
  const bank = donationSettings?.bankTransfer
  const whatsapp = (siteSettings?.whatsappNumber || '237674928982').replace(/\D/g, '')
  const confirmMsg = encodeURIComponent(
    donationSettings?.whatsappConfirmationMessage ||
      'Hello Joyous Charity! I just made a donation and would like to share my confirmation details.',
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* 1. Direct PayPal */}
        {paypal?.enabled !== false && (
          <div className="flex flex-col rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <AppIcon name="globe" size={22} />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#18141A]">
                  PayPal (Direct)
                </h3>
                <p className="text-xs text-neutral-500">Fast international card or PayPal balance</p>
              </div>
            </div>

            <CopyFieldButton
              label="Official PayPal Email"
              value={paypal?.businessEmail || 'info@joyouscharity.org'}
              className="mb-4"
            />

            {paypal?.customDonateUrl ? (
              <a
                href={paypal.customDonateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#003087] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#001f5c]"
              >
                <span>Give via PayPal</span>
                <AppIcon name="external-link" size={15} />
              </a>
            ) : (
              <form
                action="https://www.paypal.com/cgi-bin/webscr"
                method="post"
                target="_blank"
                className="mt-auto"
              >
                <input type="hidden" name="cmd" value="_donations" />
                <input
                  type="hidden"
                  name="business"
                  value={paypal?.businessEmail || 'info@joyouscharity.org'}
                />
                <input type="hidden" name="lc" value="US" />
                <input
                  type="hidden"
                  name="item_name"
                  value={paypal?.itemName || 'Joyous Charity Donation'}
                />
                <input type="hidden" name="currency_code" value={paypal?.currencyCode || 'USD'} />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#003087] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#001f5c]"
                >
                  <span>Donate with PayPal</span>
                  <AppIcon name="external-link" size={15} />
                </button>
              </form>
            )}
          </div>
        )}

        {/* 2. MTN Mobile Money (Local Cameroon) */}
        {momo?.enabled !== false && (
          <div className="flex flex-col rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 to-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/25 text-amber-800">
                <AppIcon name="smartphone" size={22} />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#18141A]">
                  {momo?.providerName || 'MTN Mobile Money (Cameroon)'}
                </h3>
                <p className="text-xs text-neutral-600">Direct transfer in Cameroon (XAF)</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <CopyFieldButton label="Account Name" value={momo?.accountName || 'Atud Clovis Tendong'} />
              <CopyFieldButton label="MoMo Number" value={momo?.accountNumber || '674928982'} />
            </div>

            {momo?.instructions && (
              <p className="mt-3 text-xs leading-relaxed text-neutral-600">{momo.instructions}</p>
            )}
          </div>
        )}

        {/* 3. WorldRemit International Mobile Money */}
        {worldRemit?.enabled !== false && (
          <div className="flex flex-col rounded-3xl border border-purple-200/70 bg-gradient-to-br from-purple-50/50 to-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 text-purple-800">
                <AppIcon name="wallet" size={22} />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#18141A]">
                  WorldRemit Transfer
                </h3>
                <p className="text-xs text-neutral-600">
                  Send from Europe, US, UK, Canada or UAE directly to Cameroon Mobile Money
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <CopyFieldButton
                label="Recipient Name"
                value={worldRemit?.recipientName || 'Atud Clovis Tendong'}
              />
              <CopyFieldButton
                label={`Mobile Money (${worldRemit?.country || 'Cameroon'})`}
                value={worldRemit?.accountNumber || '+237 674 928 982'}
              />
            </div>

            <a
              href={worldRemit?.portalUrl || 'https://www.worldremit.com/en/cameroon'}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-purple-800"
            >
              <span>Open WorldRemit</span>
              <AppIcon name="external-link" size={15} />
            </a>
          </div>
        )}

        {/* 4. Ecobank Cameroon Bank Wire */}
        {bank?.enabled !== false && (
          <div className="flex flex-col rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 to-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-[#0E7C4B]">
                <AppIcon name="landmark" size={22} />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#18141A]">
                  Bank Wire — {bank?.bankName || 'ECOBANK CAMEROON'}
                </h3>
                <p className="text-xs text-neutral-600">
                  Ideal for larger grants, churches &amp; corporate sponsorships
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <CopyFieldButton label="Account Name" value={bank?.accountName || 'JOYOUS CHARITY'} />
              <CopyFieldButton label="Account Number" value={bank?.accountNumber || '31545011950'} />
              <CopyFieldButton label="SWIFT / BIC" value={bank?.swiftCode || 'ECOCCMCX'} />
              <CopyFieldButton
                label="IBAN"
                value={bank?.iban || 'CM2110029260223154501195080'}
              />
            </div>

            <div className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-[11px] text-neutral-600">
              Bank Code: <strong>{bank?.bankCode || '10029'}</strong> · Branch:{' '}
              <strong>{bank?.branchCode || '26022'}</strong> · RIB:{' '}
              <strong>{bank?.ribKey || '80'}</strong>
              <div className="mt-1">
                {bank?.bankAddress ||
                  'Ecobank Cameroon S.A., Immeuble Champagne Plaza, Bonanjo / B.P. 582 Douala, Cameroon'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* WhatsApp Donation Confirmation Helper */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0E7C4B] text-white">
            <AppIcon name="social-whatsapp" size={20} />
          </div>
          <div>
            <div className="font-display text-base font-bold text-[#064E3B]">
              Sent a Direct Bank, WorldRemit, or MoMo Gift?
            </div>
            <p className="text-xs text-[#065F46]">
              Send us a quick WhatsApp message with your transfer confirmation so we can credit the
              right fundraising campaign and issue your official receipt.
            </p>
          </div>
        </div>
        <a
          href={`https://wa.me/${whatsapp}?text=${confirmMsg}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0E7C4B] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0A5E39]"
        >
          <AppIcon name="social-whatsapp" size={16} />
          <span>Confirm via WhatsApp</span>
        </a>
      </div>
    </div>
  )
}

export default ManualDonationChannels
