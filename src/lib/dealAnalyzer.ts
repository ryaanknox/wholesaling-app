export interface DealAnalysis {
  arv: number
  repairs: number
  buyerMax: number
  assignmentFee: number
  mao: number
  cashOffer: string
  sellerCarryOffer: string
  verdict: 'STRONG WHOLESALE' | 'CREATIVE FINANCE CANDIDATE' | 'MARGINAL' | 'PASS' | 'Incomplete'
  agentEmail: string
}

export function analyzeDeal(
  arvEstimate: number | null,
  repairsEstimate: number | null,
  assignmentFeeDefault: number = 8000,
  llcName: string = 'Your LLC'
): DealAnalysis {
  if (!arvEstimate || !repairsEstimate) {
    return {
      arv: arvEstimate || 0,
      repairs: repairsEstimate || 0,
      buyerMax: 0,
      assignmentFee: assignmentFeeDefault,
      mao: 0,
      cashOffer: 'Incomplete data',
      sellerCarryOffer: 'Incomplete data',
      verdict: 'Incomplete',
      agentEmail: '',
    }
  }

  const buyerMax = arvEstimate * 0.7 - repairsEstimate
  const mao = buyerMax - assignmentFeeDefault

  let verdict: 'STRONG WHOLESALE' | 'CREATIVE FINANCE CANDIDATE' | 'MARGINAL' | 'PASS' | 'Incomplete'
  if (mao > 0 && assignmentFeeDefault >= 7000) {
    verdict = 'STRONG WHOLESALE'
  } else if (mao <= 0) {
    verdict = 'CREATIVE FINANCE CANDIDATE'
  } else if (mao >= 3000) {
    verdict = 'MARGINAL'
  } else {
    verdict = 'PASS'
  }

  const cashOffer = `I can offer $${mao.toLocaleString()} cash, close in 14 days, as-is, no financing contingency.`

  const downPayment = Math.round(arvEstimate * 0.1)
  const loanAmount = arvEstimate - downPayment
  const monthlyPayment = Math.round((loanAmount * 0.06) / 84) // 7 years at 6%

  const sellerCarryOffer = `I can offer $${downPayment.toLocaleString()} down with the seller carrying the balance of $${loanAmount.toLocaleString()} at 6% over 7 years (~$${monthlyPayment.toLocaleString()}/month).`

  const agentEmail = `Subject: Investment Opportunity - Quick Close Available

Hi,

I'm interested in the property at [ADDRESS]. I'm a local cash buyer and investor, and I can close quickly on distressed properties.

I can offer two options:

Option A: $${mao.toLocaleString()} cash, close in 14 days, as-is, no contingencies
Option B: $${downPayment.toLocaleString()} down with seller financing at 6% over 7 years

I specialize in properties that need work and can close fast. Let me know if your seller is interested in a quick transaction.

Best regards,
Ryan
${llcName}`

  return {
    arv: arvEstimate,
    repairs: repairsEstimate,
    buyerMax,
    assignmentFee: assignmentFeeDefault,
    mao,
    cashOffer,
    sellerCarryOffer,
    verdict,
    agentEmail,
  }
}
