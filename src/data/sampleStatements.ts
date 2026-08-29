import { SampleStatement } from '../types';

export const SAMPLE_STATEMENTS: SampleStatement[] = [
  {
    id: 'chase-sapphire',
    title: 'Chase Sapphire Preferred Card',
    issuer: 'JPMorgan Chase Bank, N.A.',
    accountType: 'Credit Card',
    description: 'Multi-line merchant records, international charges, monthly rewards credit, and auto-payment.',
    badge: 'Popular',
    rawText: `CHASE SAPPHIRE PREFERRED® CARD
Account Number ending in: 8492
Statement Period: 01/05/2026 - 02/04/2026

ACCOUNT SUMMARY
Previous Balance ................................................. $1,420.50
Payments & Other Credits ........................................ -$1,420.50
Purchases ....................................................... $2,845.72
Fees Charged ....................................................... $0.00
Interest Charged ................................................... $0.00
New Balance ..................................................... $2,845.72

TRANSACTIONS
Trans Date  Post Date  Description                                                   Amount
01/06       01/07      WHOLEFDS SFO 10423                                            $94.30
                       SAN FRANCISCO CA 94107
01/08       01/08      AUTOMATIC PAYMENT - THANK YOU                                -$1,420.50
01/09       01/10      UBER *TRIP 8492 SAN FRANCISCO CA                              $32.40
01/10       01/11      DELTA AIR LINES 00623918491                                   $480.20
                       ATLANTA GA - TICKET FLIGHT SFO-JFK
01/12       01/13      BLUE BOTTLE COFFEE                                            $14.85
                       OAKLAND CA
01/15       01/16      AMAZON.COM*MD4921 GROCERY & HOUSEHOLD                         $112.45
                       SEATTLE WA
01/18       01/19      CHEVRON 0094120                                               $58.90
                       SAN MATEO CA
01/21       01/22      NETFLIX.COM MONTHLY SUBSCRIPTION                              $22.99
                       LOS GATOS CA
01/24       01/25      SWEETGREEN MISSION DIST                                       $18.75
                       SAN FRANCISCO CA
01/26       01/27      APPLE.COM/BILL - ICLOUD+ 2TB STORAGE                           $9.99
                       CUPERTINO CA
01/28       01/29      TARGET STORE T-2849                                           $142.10
                       COLMA CA
01/30       01/31      AIRBNB *HM9482701                                             $785.00
                       SAN FRANCISCO CA - LODGING
02/01       02/02      TRADER JOE'S #148                                             $88.40
                       SAN FRANCISCO CA
02/02       02/03      TARGET STORE T-2849 RETURN/REFUND                             -$35.50
                       COLMA CA - MERCHANDISE CREDIT
02/03       02/04      SPOTIFY USA SUBSCRIPTION                                      $11.99
                       NEW YORK NY
02/04       02/04      DOORDASH*CHIPOTLE 9140                                        $38.80
                       SAN FRANCISCO CA`,
  },
  {
    id: 'amex-gold',
    title: 'American Express Gold Card',
    issuer: 'American Express National Bank',
    accountType: 'Credit Card',
    description: 'Dining credits, supermarket spend, airline fee statement credit, and rewards.',
    badge: 'Dining & Travel',
    rawText: `AMERICAN EXPRESS®
Account Ending: 31008
Statement Closing Date: 02/15/2026

Summary of Account
Previous Balance: $3,210.40
Payments / Credits: -$3,220.40
New Charges: $1,985.34
Total Balance: $1,975.34

Payments and Credits
01/18/26  ONLINE PAYMENT - THANK YOU                                -$3,210.40
01/20/26  AMEX DINING STATEMENT CREDIT - GRUBHUB                        -$10.00

Detail of Charges
01/16/26  TRADER JOE'S #502 PASADENA CA                                 $124.50
01/17/26  GRUBHUB*SWEETGREEN RESTAURANT NEW YORK NY                      $34.20
01/21/26  SHELL OIL 57449201 PASADENA CA                                 $64.80
01/23/26  UNITED AIRLINES 016284719 CHICAGO IL                          $365.00
01/25/26  EQUINOX FITNESS CLUB MONTHLY DUES LOS ANGELES CA              $290.00
01/28/26  EREWHON NATURAL FOODS LOS ANGELES CA                          $188.75
01/30/26  NOBU MALIBU DINING MALIBU CA                                  $340.50
02/02/26  WARBY PARKER OPTICAL NEW YORK NY                              $195.00
02/05/26  NEW YORK TIMES DIGITAL SUBSCRIPTION NEW YORK NY                $25.00
02/08/26  THE HOME DEPOT #6612 GLENDALE CA                              $212.60
02/11/26  STARBUCKS STORE 10294 PASADENA CA                              $16.40
02/14/26  LYFT *RIDE 02-14 SAN FRANCISCO CA                              $43.59
02/15/26  ANNUAL MEMBERSHIP FEE                                          $85.00`,
  },
  {
    id: 'wells-fargo-checking',
    title: 'Wells Fargo Premier Checking',
    issuer: 'Wells Fargo Bank, N.A.',
    accountType: 'Checking',
    description: 'Direct deposits (payroll), utility bill pays, Zelle transfers, mortgage, and ATM withdrawals.',
    badge: 'Checking Account',
    rawText: `WELLS FARGO PREMIER CHECKING
Account Number: ...9812
Statement Period: Jan 01, 2026 through Jan 31, 2026

Account Activity Summary
Beginning Balance on Jan 1 ..................................... $5,420.00
Deposits and Other Additions (3) .............................. $7,250.00
Withdrawals and Other Subtractions (11) ....................... -$5,890.35
Ending Balance on Jan 31 ....................................... $6,779.65

TRANSACTION HISTORY
Date        Description                                          Deposits/Credits   Withdrawals/Debits
01/02/2026  ZONED PAYROLL DIRECT DEP - TECH CORP                    $3,500.00
01/03/2026  PACIFIC GAS & ELEC BILL PAY WEB 94821                                           $185.40
01/05/2026  MORTGAGE LOAN PAYMENT 8391024-WF HM                                           $2,450.00
01/08/2026  ATM CASH WITHDRAWAL #0491 SFO DOWNTOWN                                          $200.00
01/12/2026  COMCAST CABLE INTERNET AUTOPAY                                                   $89.99
01/15/2026  WELLS FARGO AUTO LOAN PYMT 441029                                               $485.00
01/16/2026  ZONED PAYROLL DIRECT DEP - TECH CORP                    $3,500.00
01/19/2026  ZELLE PAYMENT TO SARAH MILLER - DINNER SPLIT                                     $65.00
01/22/2026  STATE FARM INSURANCE AUTOPAY 910248                                             $145.00
01/24/2026  CITY WATER & SEWER UTILITIES                                                     $72.40
01/27/2026  ZELLE TRANSFER FROM DANIEL K - CONCERT TICKET             $250.00
01/29/2026  KAISER PERMANENTE HEALTH PREMIUM                                                $310.00
01/30/2026  GEICO CASUALTY INS AUTOPAY                                                      $125.00
01/31/2026  MONTHLY SERVICE FEE WAIVED ($0.00)                                                $0.00`,
  },
  {
    id: 'apple-card',
    title: 'Apple Card Monthly Statement',
    issuer: 'Goldman Sachs Bank USA',
    accountType: 'Credit Card',
    description: 'Apple services, Daily Cash rewards adjustments, contactless payments, and clean modern format.',
    badge: 'Digital Statement',
    rawText: `Apple Card Statement
Goldman Sachs Bank USA, Salt Lake City Branch
Statement Period: February 1, 2026 - February 28, 2026
Account: ...4901

Summary
Previous Balance: $940.20
Payments: -$940.20
Transactions: $1,280.45
Daily Cash Adjustment: -$24.50
Total Balance as of Feb 28, 2026: $1,255.95

Transactions
Date         Description                                            Amount      Daily Cash
Feb 02, 2026 Apple Services (iCloud+, Apple Music Family)           $28.95      3% ($0.87)
Feb 04, 2026 Electronic Payment Received - Thank You               -$940.20     -
Feb 06, 2026 EXXONMOBIL 48291 AUSTIN TX                             $48.50      3% ($1.46)
Feb 09, 2026 NIKE STORE #420 AUSTIN TX                             $145.00      3% ($4.35)
Feb 12, 2026 H-E-B GROCERY #392 AUSTIN TX                          $164.20      2% ($3.28)
Feb 14, 2026 UCHI RESTAURANT AUSTIN TX                             $285.00      2% ($5.70)
Feb 17, 2026 DAILY CASH BONUS REBATE                                -$24.50     -
Feb 19, 2026 PANERA BREAD #2041 AUSTIN TX                           $22.80      3% ($0.68)
Feb 22, 2026 ACE HARDWARE AUSTIN TX                                 $76.40      3% ($2.29)
Feb 25, 2026 BEST BUY #1094 TECH HARDWARE                          $445.00      2% ($8.90)
Feb 28, 2026 BLUE BOTTLE COFFEE AUSTIN TX                           $14.60      2% ($0.29)`,
  }
];
