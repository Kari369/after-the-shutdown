// Starter stories and information-request rules.
// Every promise carries its source and the date of the newest evidence we found.
// "evidenceDate" is the date of the report, not today's date. Facts checked on 13 December 2026.

window.STORIES = [
  {
    id: 'ogijo', title: 'Lead poisoning in Ogijo', place: 'Ogijo, Ogun State', country: 'Nigeria', region: 'Africa', topics: ['Health', 'Pollution'],
    summary: 'Seven battery-recycling factories were ordered to close in November 2025 after reporters found lead in people’s blood. Some began reopening in February 2026 after agreeing to pollution controls.',
    promises: [
      {
        id: 'ogijo-blood', what: 'Give residents the results of government blood tests',
        who: 'Ogun State government', due: '', since: '2026-02-28', sinceWords: 'the end of February 2026, when samples were taken',
        evidence: 'In November 2025 the state’s environment commissioner said lead test results would be made public. Nearly 500 people gave blood in February 2026. By 17 September the results had not been released, and reporters had asked for the report 10 times.',
        evidenceDate: '2026-09-17',
        ask: 'the number of people tested for lead in Ogijo in February 2026, the totals for each blood-lead level, and the date individual results will be given to residents',
        sources: [
          { name: 'The Examination, 17 September 2026', url: 'https://www.theexamination.org/articles/ogijo-nigeria-lead-poisoning-cleanup-blood-tests' },
          { name: 'TheCable, 28 November 2025 (the promise)', url: 'https://www.thecable.ng/ogun-shuts-seven-lead-acid-battery-firms-in-ogijo-over-alleged-poisoning' }
        ]
      },
      {
        id: 'ogijo-wells', what: 'Build wells and plant trees using money four companies were ordered to pay',
        who: 'Ogun State government', due: '', since: '', sinceWords: '',
        evidence: 'Four companies were ordered to pay about $150,000 in total. Contaminated soil was removed in August 2026, but officials said the wells and tree planting had not begun.',
        evidenceDate: '2026-09-17',
        ask: 'how much of the cleanup money has been received and spent, and the start and finish dates for the wells and tree planting',
        sources: [{ name: 'The Examination, 17 September 2026', url: 'https://www.theexamination.org/articles/ogijo-nigeria-lead-poisoning-cleanup-blood-tests' }]
      }
    ]
  },
  {
    id: 'owino', title: 'Lead poisoning in Owino Uhuru', place: 'Owino Uhuru, Mombasa', country: 'Kenya', region: 'Africa', topics: ['Health', 'Pollution', 'Justice and money'],
    summary: 'Residents won Sh1.3 billion for poisoning linked to a battery-recycling plant. The Supreme Court restored the award in December 2024.',
    promises: [
      {
        id: 'owino-ten', what: 'Pay residents at least 10% of their compensation, about Sh130 million',
        who: 'National Environment Management Authority and the National Treasury', due: '2026-12-15', since: '', sinceWords: '',
        evidence: 'A court in Mombasa set this deadline in October 2026. We found no report that it has been paid.',
        evidenceDate: '2026-10-14',
        ask: 'whether the 10% payment has been made, the date and amount, and how residents will receive it',
        sources: [{ name: 'The Star, 14 October 2026', url: 'https://www.the-star.co.ke/news/2026-10-14-nema-treasury-to-pay-lead-poisoning-victims-sh130m' }]
      },
      {
        id: 'owino-plan', what: 'File a plan for paying the full compensation',
        who: 'National Environment Management Authority', due: '2027-01-18', since: '', sinceWords: '',
        evidence: 'The court ordered the plan to be filed before 18 January 2027. An earlier order for a payment plan had not been followed.',
        evidenceDate: '2026-10-14',
        ask: 'a copy of the payment plan, the amount due each year, and the budget it will come from',
        sources: [{ name: 'The Star, 14 October 2026', url: 'https://www.the-star.co.ke/news/2026-10-14-nema-treasury-to-pay-lead-poisoning-victims-sh130m' }]
      },
      {
        id: 'owino-full', what: 'Pay the full Sh1.3 billion award within 90 days of the Supreme Court judgment',
        who: 'National Environment Management Authority and the other parties ordered to pay', due: '2025-03-06', since: '', sinceWords: '',
        evidence: 'Campaigner Phyllis Omido said payment was due within 90 days of the 6 December 2024 judgment, and that residents had received nothing so far. We worked out the due date from that statement.',
        evidenceDate: '2026-10-14',
        ask: 'how much of the Sh1.3 billion award has been paid, by whom, and when the rest will be paid',
        sources: [{ name: 'The Star, 14 October 2026', url: 'https://www.the-star.co.ke/news/2026-10-14-nema-treasury-to-pay-lead-poisoning-victims-sh130m' }]
      }
    ]
  },
  {
    id: 'jharia', title: 'Underground coal fires in Jharia', place: 'Jharia, Jharkhand', country: 'India', region: 'Asia', topics: ['Mining', 'Housing', 'Pollution'],
    summary: 'Coal has burned under Jharia for about a century. A gas leak in the same coalfield killed three people in December 2025.',
    promises: [
      {
        id: 'jharia-2009', what: 'Control the fires and move families to safety under the 2009 plan',
        who: 'Government of India', due: '2021-08-31', since: '', sinceWords: '', outcome: 'missed',
        evidence: 'The plan ended in August 2021 without fully solving the problem. The government says the number of fire sites fell from 77 to 27.',
        evidenceDate: '2025-06-25',
        ask: 'how many families were moved under the 2009 plan, and how much of its budget was spent',
        sources: [
          { name: 'The Week, 25 June 2025', url: 'https://www.theweek.in/news/india/2025/06/25/jharia-s-burning-belly-gets-a-fresh-lifeline-cabinet-clears-revised-rs-5-940-cr-rehabilitation-plan.html' },
          { name: 'EnergyWatch, 25 September 2023', url: 'https://www.energywatch.in/coal/jharia-master-plan-govt-says-area-under-fire-reduced-significantly-rr-underway' }
        ]
      },
      {
        id: 'jharia-2025', what: 'Move 15,080 families away from the most dangerous areas',
        who: 'Jharia Rehabilitation and Development Authority', due: '', since: '2025-06-25', sinceWords: 'the revised plan was approved on 25 June 2025',
        evidence: 'The official page for the revised plan lists 15,080 families but gives no deadline and no progress figures.',
        evidenceDate: '2026-12-13', evidenceWords: 'Page checked 13 December 2026',
        ask: 'how many of the 15,080 families have been moved so far, how many are waiting, and the target date for finishing',
        sources: [
          { name: 'Jharia Rehabilitation and Development Authority', url: 'https://www.jrdadhanbad.in/jharia-master-plan/' },
          { name: 'Down To Earth, 21 January 2026 (gas leak)', url: 'https://www.downtoearth.org.in/mining/three-deaths-due-to-deadly-gas-leak-in-dhanbad-exposes-enduring-risks-of-jharia-coalfield' }
        ]
      }
    ]
  },
  {
    id: 'sa-toilets', title: 'Pit toilets in South African schools', place: 'Eastern Cape, KwaZulu-Natal and Limpopo', country: 'South Africa', region: 'Africa', topics: ['Schools', 'Health'],
    summary: 'Five-year-old Michael Komape died in a school pit toilet in Limpopo in 2014. The education department later set a deadline of March 2025 to end unsafe school toilets.',
    promises: [
      {
        id: 'sa-toilets-2025', what: 'End unsafe pit toilets in schools by March 2025',
        who: 'Department of Basic Education', due: '2025-03-31', since: '', sinceWords: '',
        evidence: 'The minister told parliament that 1,255 schools were still affected, 847 of them in the Eastern Cape. The minister also said this was not a final national count, because provinces reported at different times.',
        evidenceDate: '2026-12-05',
        ask: 'a list of the 1,255 affected schools, how many still use pit toilets as their main toilets, and the finish date for each one',
        sources: [{ name: 'Cape Times, December 2026', url: 'https://iol.co.za/capetimes/news/2026-12-05-1255-schools-still-affected-by-pit-latrine-and-sanitation-backlog/' }]
      }
    ]
  },
  {
    id: 'cladding', title: 'Unsafe cladding after the Grenfell fire', place: 'England', country: 'United Kingdom', region: 'Europe', topics: ['Housing', 'Justice and money'],
    summary: 'The Grenfell Tower fire in 2017 showed how dangerous some cladding is. Thousands of buildings in England were later found to have unsafe cladding.',
    promises: [
      {
        id: 'cladding-2029', what: 'Fix every high-rise with unsafe cladding in a government-funded scheme by the end of 2029',
        who: 'Ministry of Housing, Communities and Local Government', due: '2029-12-31', since: '', sinceWords: '',
        evidence: 'At the end of October 2026, work had not started on 2,103 of 4,740 buildings with unsafe cladding (44%). That count includes buildings from 11 metres tall, so it is wider than this promise.',
        evidenceDate: '2026-10-31',
        ask: 'how many buildings over 18 metres have no start date, and what will happen to landlords who miss the deadline',
        sources: [
          { name: 'UK government data, October 2026', url: 'https://www.gov.uk/government/publications/building-safety-remediation-monthly-data-release-october-2026/building-safety-remediation-monthly-data-release-october-2026' },
          { name: 'UK government plan, 2 December 2024', url: 'https://www.gov.uk/government/publications/accelerating-remediation-a-plan-for-increasing-the-pace-of-remediation-of-buildings-with-unsafe-cladding-in-england/remediation-acceleration-plan' }
        ]
      }
    ]
  },
  {
    id: 'turkiye', title: 'Homes after the Türkiye earthquakes', place: 'Hatay and 10 other provinces', country: 'Türkiye', region: ['Europe', 'Asia'], topics: ['Housing', 'Climate and disasters'],
    summary: 'Two earthquakes in February 2023 destroyed homes across 11 provinces.',
    promises: [
      {
        id: 'turkiye-homes', what: 'Build 319,000 homes within a year of the earthquakes',
        who: 'Government of Türkiye', due: '2024-02-06', since: '', sinceWords: '', outcome: 'missed',
        evidence: 'The promise was missed. By January 2025, almost two years after the earthquakes, 201,580 homes and workplaces had been delivered. The government then said it had delivered 450,000 by December 2025. Its own report said about 360,000 people were still living in containers, 156,000 of them in Hatay.',
        evidenceDate: '2026-02-06',
        ask: 'how many people still live in containers, how many finished homes are empty, and when the last family will move',
        sources: [
          { name: 'Agos, 6 February 2026', url: 'https://www.agos.com.tr/en/news/360-000-citizens-still-living-in-containers-39396' },
          { name: 'Turkish Minute, 5 February 2025', url: 'https://turkishminute.com/2025/02/05/housing-remain-a-pressing-problem-for-turkey-quake-victim-as-promises-of-reconstrction-unfulfilled/' },
          { name: 'Balkan Insight, 6 February 2025', url: 'https://balkaninsight.com/2025/02/06/two-years-after-turkeys-quakes-650000-still-stuck-in-containers/' }
        ]
      }
    ]
  },
  {
    id: 'canada-water', title: 'Unsafe tap water in First Nations communities', place: 'First Nations communities', country: 'Canada', region: 'Americas', topics: ['Water', 'Health'],
    summary: 'In 2015 Justin Trudeau pledged to end long-term drinking water advisories in First Nations communities within five years.',
    promises: [
      {
        id: 'canada-water-end', what: 'End every long-term drinking water advisory in First Nations communities',
        who: 'Indigenous Services Canada', due: '2020-11-04', since: '', sinceWords: '',
        evidence: 'In May 2026 there were still 40 long-term advisories in 37 communities. We worked out the due date by counting five years from November 2015, when the new government took office.',
        evidenceDate: '2026-05-11',
        ask: 'the current number of long-term advisories, the finish date for each community, and how many advisories have come back after being lifted',
        sources: [
          { name: 'Water Canada, 11 May 2026', url: 'https://www.watercanada.net/40-first-nations-communities-still-under-long-term-drinking-water-advisories-where-the-projects-stand/' },
          { name: 'Council of Canadians (the 2015 pledge)', url: 'https://canadians.org/fn-water/' }
        ]
      }
    ]
  },
  {
    id: 'bogo', title: 'Typhoon homes that were never built', place: 'Bogo City, Cebu', country: 'Philippines', region: 'Asia', topics: ['Housing', 'Climate and disasters', 'Justice and money'],
    summary: 'Bogo City was promised homes for survivors of Typhoon Haiyan, known locally as Yolanda, which struck in 2013. A deal for 750 homes was signed in 2019 and later cut to 387.',
    promises: [
      {
        id: 'bogo-homes', what: 'Finish 387 homes for typhoon survivors',
        who: 'Bogo City government and the National Housing Authority', due: '2024-07-27', since: '', sinceWords: '',
        evidence: 'Government auditors said not one home had been finished by 31 December 2025. The city blamed a land dispute and work stoppages.',
        evidenceDate: '2026-10-06',
        ask: 'how many of the 387 homes are finished today, how much money has been spent, and the new completion date',
        sources: [{ name: 'The Freeman, 6 October 2026', url: 'https://www.philstar.com/the-freeman/cebu-news/2026/10/06/2561252/13-years-after-yolanda-unfinished-housing' }]
      }
    ]
  },
  {
    id: 'mariana', title: 'New towns after the Mariana dam collapse', place: 'Mariana, Minas Gerais', country: 'Brazil', region: 'Americas', topics: ['Mining', 'Housing', 'Pollution'],
    summary: 'A mining waste dam collapsed in November 2015 and destroyed the village of Bento Rodrigues. The mining company Samarco had to build a new town.',
    promises: [
      {
        id: 'mariana-last', what: 'Finish the last six properties in the new towns by the end of 2026',
        who: 'Samarco', due: '2026-12-31', since: '', sinceWords: '',
        evidence: 'Samarco said 389 properties were finished and six more would be done by the end of 2026. Residents and their advisers said the new towns were not finished. A court had first set a deadline of February 2021.',
        evidenceDate: '2025-11-05',
        ask: 'the completion date for each of the six properties, and how many finished homes still need repairs',
        sources: [
          { name: 'Brasil de Fato, 5 November 2025 (Portuguese)', url: 'https://www.brasildefato.com.br/2025/11/05/10-anos-de-mariana-atingidos-ainda-relatam-desafios-e-obras-de-reassentamento-inacabadas/' },
          { name: 'Acontece Minas Gerais (first deadline, Portuguese)', url: 'https://aconteceminasgerais.com.br/oito-anos-apos-tragedia-de-mariana-mais-de-100-familias-ainda-esperam-nova-casa/' }
        ]
      }
    ]
  }
];

window.TOPICS = ['Health', 'Water', 'Pollution', 'Housing', 'Schools', 'Climate and disasters', 'Mining', 'Justice and money'];
window.REGIONS = ['Africa', 'Asia', 'Europe', 'Americas'];

window.LAWS = {
  Nigeria: {
    act: 'Freedom of Information Act 2011', days: 7,
    facts: ['Anyone can ask, and you don’t have to say why (section 1).', 'The office has 7 days to answer (section 4). It can take up to 7 more in some cases (section 6).', 'No answer in time counts as a refusal (section 7).'],
    next: 'You can ask a court to review the refusal within 30 days (section 20).',
    tip: 'Ask for totals, not names. Personal health records are protected (section 14).',
    checked: 'We read these rules in the Act.', source: { name: 'Freedom of Information Act 2011', url: 'https://www.cbn.gov.ng/FOI/Freedom%20Of%20Information%20Act.pdf' }
  },
  Kenya: {
    act: 'Access to Information Act 2016', days: 21,
    facts: ['The office has 21 days to decide.', 'If someone’s life or freedom is at risk, the limit is 48 hours.', 'No decision in time counts as a refusal.'],
    next: 'You can ask the Commission on Administrative Justice to review it.',
    tip: 'Check who is allowed to apply before you send it.',
    checked: 'These come from guides and a court judgment. We have not read the Act itself.', source: { name: 'Africa Check guide', url: 'https://africacheck.org/factsheets/guide-how-to-use-your-right-to-government-information-in-kenya/' }
  },
  India: {
    act: 'Right to Information Act 2005', days: 30,
    facts: ['The office has 30 days to answer (section 7).', 'If it concerns someone’s life or liberty, the limit is 48 hours.', 'No answer in time counts as a refusal.'],
    next: 'You can file a first appeal with a senior officer in the same organisation.',
    tip: 'There may be a small fee. Check the office’s instructions before you send it.',
    checked: 'These come from guides. We have not read the Act itself.', source: { name: 'Section 7 guide', url: 'https://righttoinformation.wiki/act/section-7' }
  },
  Other: {
    act: '', days: 0, facts: ['Many countries have an information law, but we have not added this one yet.'],
    next: 'Look up the appeal rules for this country.', tip: 'Add the name of the law before you send the letter.', checked: '', source: null
  }
};

window.EXAMPLE = {
  title: 'Made-up example: Riverside dye works', place: 'Riverside', country: 'Kenya', date: '2026-03-02',
  text: 'Residents of Riverside marched on Monday after dye from a closed factory turned the river red. The water ministry promised to test every well in the area within 60 days. "We have waited long enough," said shop owner Amina Yusuf. The county government will pay for clean water deliveries until the tests are finished, officials said. A judge ordered the factory owner to remove the chemical drums by 30 June 2026. The company has denied causing the pollution. The environment agency agreed to publish the full test results by the end of the year. Heavy rain could make the spill worse this week.'
};
