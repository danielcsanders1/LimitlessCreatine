// Single source of truth for all decision tree data

export type StepStatus = 'not_started' | 'in_progress' | 'done'

export interface TreeNode {
  id: string
  label: string
  shortLabel: string
  description: string
  type: 'step' | 'decision' | 'parallel' | 'milestone'
  status: StepStatus
  details?: string[]
}

export interface DecisionOption {
  id: string
  label: string
  description: string
  impacts: string[]
}

export interface Decision {
  nodeId: string
  question: string
  options: DecisionOption[]
}

export const NODES: TreeNode[] = [
  {
    id: 'submitted',
    label: 'Submitted to Benchtop',
    shortLabel: 'Submitted',
    description: 'Both proposed formulas submitted for benchtop development.',
    type: 'step',
    status: 'done',
    details: [
      '3-gummy serving, ~3.5 g serving weight',
      '30 servings per container',
      '30% / 500-mesh creatine monohydrate',
      'Proposed flavor: Strawberry Mango',
    ],
  },
  {
    id: 'decision_profile',
    label: '1 · Active Profile Selection',
    shortLabel: 'Profile',
    description: 'Choose the active profile first. It drives sample review, flavor approval, costing, ingredients and packaging requirements.',
    type: 'decision',
    status: 'not_started',
  },
  {
    id: 'benchtop',
    label: 'Benchtop Development',
    shortLabel: 'Benchtop',
    description: 'Both formulas are submitted. Review and advance benchtop samples for the single selected active profile.',
    type: 'step',
    status: 'in_progress',
  },
  {
    id: 'decision_flavor',
    label: '2 · Flavor Approval',
    shortLabel: 'Flavor',
    description: 'Approve taste from benchtop samples. Rework if needed.',
    type: 'decision',
    status: 'not_started',
  },
  {
    id: 'costing',
    label: 'Costing Review',
    shortLabel: 'Costing',
    description: 'Review manufacturing, packaging and testing quote; authorize pilot.',
    type: 'step',
    status: 'not_started',
  },
  {
    id: 'decision_brand',
    label: '3 · Brand Name Decision',
    shortLabel: 'Brand',
    description: 'Choose Mannie Punch or Knockout Punch. Must be locked before bag design and print.',
    type: 'decision',
    status: 'not_started',
  },
  {
    id: 'procurement',
    label: 'Order Bags + Ingredients',
    shortLabel: 'Procurement',
    description: 'Design and approve bags/sachets; order 10,000 bags + 10,000 sachet packets while pilot ingredients arrive.',
    type: 'step',
    status: 'not_started',
    details: [
      '10,000 resealable bags (initial purchase)',
      '10,000 sachet packets (initial purchase)',
      'Pilot ingredients ordered in parallel',
    ],
  },
  {
    id: 'parallel_marketing',
    label: 'Website & Marketing Track',
    shortLabel: 'Marketing',
    description: 'Build website and marketing materials, start static ads, prepare UGC creator outreach — runs alongside packaging and pilot.',
    type: 'parallel',
    status: 'not_started',
    details: [
      'Build website and product pages',
      'Prepare static ad creative',
      'Line up UGC creators for sampling',
      'Depends on brand name decision',
    ],
  },
  {
    id: 'pilot',
    label: 'Pilot Run + Sachet Samples',
    shortLabel: 'Pilot',
    description: '2,500-unit pilot run plus 3,000 sachet-packed samples. Full-panel testing required.',
    type: 'step',
    status: 'not_started',
    details: [
      '2,500 pilot units (planning target)',
      '3,000 sachet sample units',
      'Full-panel testing: heavy metals, micro, one analyte',
      'All quantities apply to the single selected SKU.',
    ],
  },
  {
    id: 'formula_approval',
    label: 'Formula Approval',
    shortLabel: 'Approved',
    description: 'Review pilot results, confirm product release for sale and creator distribution.',
    type: 'milestone',
    status: 'not_started',
  },
  {
    id: 'design_print',
    label: 'Design & Print Bags',
    shortLabel: 'Print',
    description: 'Finalize label content, approve proofs, print the initial bag and sachet order.',
    type: 'step',
    status: 'not_started',
  },
  {
    id: 'launch',
    label: 'Launch',
    shortLabel: 'Launch',
    description: 'Product goes live. Ship sachet samples to UGC creators. Collect feedback and content.',
    type: 'milestone',
    status: 'not_started',
  },
  {
    id: 'reorder_gate',
    label: 'First Reorder Gate',
    shortLabel: 'Reorder',
    description: 'After ~70% of pilot units sell (~1,750 units), estimate reorder velocity and place the first reorder.',
    type: 'milestone',
    status: 'not_started',
    details: [
      '70% of 2,500 = 1,750 units threshold',
      'Track net units sold and selling days by SKU',
      'Compare demand vs replenishment lead time',
    ],
  },
]

// Connection definitions: from -> to
export const EDGES: Array<{ from: string; to: string; label?: string }> = [
  { from: 'submitted', to: 'decision_profile' },
  { from: 'decision_profile', to: 'benchtop' },
  { from: 'benchtop', to: 'decision_flavor' },
  { from: 'decision_flavor', to: 'costing' },
  { from: 'costing', to: 'decision_brand' },
  { from: 'decision_brand', to: 'procurement' },
  { from: 'decision_brand', to: 'parallel_marketing', label: 'parallel' },
  { from: 'procurement', to: 'pilot' },
  { from: 'pilot', to: 'formula_approval' },
  { from: 'formula_approval', to: 'design_print' },
  { from: 'design_print', to: 'launch' },
  { from: 'launch', to: 'reorder_gate' },
  { from: 'parallel_marketing', to: 'launch', label: 'joins' },
]

export const DECISIONS: Decision[] = [
  {
    nodeId: 'decision_profile',
    question: 'First: which one active profile will you launch?',
    options: [
      {
        id: 'option_a',
        label: 'Option A: Creatine + Multi',
        description: 'Creatine monohydrate (1 g) + Vit C, B6, B12, Zinc, B9, Biotin, D3.',
        impacts: [
          'Single SKU launched — simpler operations',
          'Pilot quantities apply to one product: 2,500 units + 3,000 sachets',
          'Bag and sachet orders: 10,000 each for one SKU',
          'Review taste and quote for Creatine + Multi before proceeding',
          'Label content must reflect the Multi formula',
        ],
      },
      {
        id: 'option_b',
        label: 'Option B: Creatine + Urolithin A + CoQ10',
        description: 'Creatine monohydrate (1 g), Urolithin A (500 mg), CoQ10 (100 mg).',
        impacts: [
          'Single SKU launched — simpler operations',
          'Pilot quantities apply to one product: 2,500 units + 3,000 sachets',
          'Bag and sachet orders: 10,000 each for one SKU',
          'Review taste and quote for Creatine + Urolithin A + CoQ10 before proceeding',
          'Label content must reflect Urolithin A + CoQ10',
        ],
      },
    ],
  },
  {
    nodeId: 'decision_flavor',
    question: 'Which flavor do you approve from benchtop samples?',
    options: [
      {
        id: 'strawberry_mango',
        label: 'Strawberry Mango',
        description: 'Currently proposed flavor on intake forms.',
        impacts: [
          'Costing proceeds with Strawberry Mango flavor profile',
          'Flavor wording can be added to the selected formula packaging concept',
          'Marketing materials use Strawberry Mango branding',
        ],
      },
      {
        id: 'other_flavor',
        label: 'Other / To Be Decided',
        description: 'Requires another benchtop round with alternative flavor (persimmon or other).',
        impacts: [
          'Additional benchtop iteration required — timeline extends',
          'Costing delayed until new flavor approved',
          'Packaging artwork on hold',
        ],
      },
    ],
  },
  {
    nodeId: 'decision_brand',
    question: 'Which brand name will you use?',
    options: [
      {
        id: 'mannie_punch',
        label: 'Mannie Punch',
        description: 'Mannie Punch — an everyday-wellness naming option, not limited to athletes.',
        impacts: [
          'Bag artwork features "Mannie Punch" branding',
          'Website uses Mannie Punch naming and inclusive everyday-wellness messaging',
          'All ad creative uses Mannie Punch name',
          'UGC creators briefed with Mannie Punch brand kit',
        ],
      },
      {
        id: 'knockout_punch',
        label: 'Knockout Punch',
        description: 'Knockout Punch — an everyday-wellness naming option for healthier daily routines.',
        impacts: [
          'Bag artwork features "Knockout Punch" branding',
          'Website uses Knockout Punch naming and inclusive everyday-wellness messaging',
          'All ad creative uses Knockout Punch name',
          'UGC creators briefed with Knockout Punch brand kit',
        ],
      },
    ],
  },
]

// Formula detail tables for the impact panel
export const FORMULA_A = {
  name: 'Creatine + Multi',
  actives: [
    { name: 'Creatine monohydrate', amount: '1 g' },
    { name: 'Vitamin C', amount: '100 mg' },
    { name: 'Vitamin B6', amount: '1.6 mg' },
    { name: 'Vitamin B12', amount: '2.4 mcg' },
    { name: 'Zinc', amount: '8 mg' },
    { name: 'Vitamin B9 (Folate)', amount: '150 mcg' },
    { name: 'Biotin', amount: '1,000 mcg' },
    { name: 'Vitamin D3', amount: '20 mcg' },
  ],
}

export const FORMULA_B = {
  name: 'Creatine + Urolithin A + CoQ10',
  actives: [
    { name: 'Creatine monohydrate', amount: '1 g' },
    { name: 'Urolithin A', amount: '500 mg' },
    { name: 'CoQ10', amount: '100 mg' },
  ],
}

// Mockup image map
export const MOCKUP_IMAGES: Record<string, Record<string, string>> = {
  mannie_punch: {
    option_a: '/mockups/mannie-multi-wellness-v2.png',
    option_b: '/mockups/mannie-urolithin-wellness-v2.png',
  },
  knockout_punch: {
    option_a: '/mockups/knockout-multi-wellness-v2.png',
    option_b: '/mockups/knockout-urolithin-wellness-v2.png',
  },
}
