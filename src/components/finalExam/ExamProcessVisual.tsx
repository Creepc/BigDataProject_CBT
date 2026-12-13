import { HdfsFlow } from './HdfsFlow'
import { MapReduceFlow } from './MapReduceFlow'

const hdfsConcepts = new Set([
  'hadoop-hdfs', 'hadoop-read', 'hadoop-write', 'hadoop-blocks',
  'hadoop-failures', 'hadoop-topology', 'hadoop-splits', 'hadoop-metadata',
])

const mapReduceConcepts = new Set([
  'mr-model', 'mr-map', 'mr-shuffle', 'mr-partition', 'mr-reducer',
  'mr-wc', 'mr-ordering', 'mr-skew', 'hadoop-streaming', 'hadoop-protocol',
])

export function ExamProcessVisual({ conceptId }: { conceptId: string }) {
  if (hdfsConcepts.has(conceptId)) return <HdfsFlow conceptId={conceptId} />
  if (mapReduceConcepts.has(conceptId)) return <MapReduceFlow conceptId={conceptId} />
  return null
}
