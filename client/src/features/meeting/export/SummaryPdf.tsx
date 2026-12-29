import type { SummaryResponse } from '@meeting/shared';
import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import cyrillic400 from '@fontsource/wix-madefor-display/files/wix-madefor-display-cyrillic-400-normal.woff?url';
import cyrillic700 from '@fontsource/wix-madefor-display/files/wix-madefor-display-cyrillic-700-normal.woff?url';
import latin400 from '@fontsource/wix-madefor-display/files/wix-madefor-display-latin-400-normal.woff?url';
import latin700 from '@fontsource/wix-madefor-display/files/wix-madefor-display-latin-700-normal.woff?url';
import { texts } from '@/texts';
import { formatTaskMeta } from './formatText';

// fontsource splits the font by script: digits and Latin letters live in the latin subset
Font.register({
  family: 'WixCyrillic',
  fonts: [{ src: cyrillic400 }, { src: cyrillic700, fontWeight: 700 }],
});
Font.register({
  family: 'WixLatin',
  fonts: [{ src: latin400 }, { src: latin700, fontWeight: 700 }],
});

const styles = StyleSheet.create({
  page: { padding: 54, color: '#0a0527', fontFamily: ['WixCyrillic', 'WixLatin'], fontSize: 12 },
  h1: { fontSize: 22, fontWeight: 700, marginBottom: 24 },
  h2: { fontSize: 13, fontWeight: 700, color: '#2264dc', marginBottom: 8 },
  summary: { lineHeight: 1.6, marginBottom: 24 },
  task: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e4e4ea' },
  meta: { color: '#5e5b73', marginTop: 4 },
});

export function SummaryPdf({ summary, tasks }: SummaryResponse) {
  return (
    <Document title={texts.app.name}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>{texts.app.name}</Text>
        <Text style={styles.h2}>{texts.result.summary}</Text>
        <Text style={styles.summary}>{summary}</Text>
        <Text style={styles.h2}>{texts.result.tasks}</Text>
        {tasks.length === 0 && <Text>{texts.result.noTasks}</Text>}
        {tasks.map((task) => {
          const meta = formatTaskMeta(task);
          return (
            <View key={task.id} style={styles.task} wrap={false}>
              <Text>{task.title}</Text>
              {meta && <Text style={styles.meta}>{meta}</Text>}
            </View>
          );
        })}
      </Page>
    </Document>
  );
}
