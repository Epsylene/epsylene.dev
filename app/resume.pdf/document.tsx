import path from 'path'
import { ReactNode } from 'react'
import { Document, Font, Link, Page, Path, StyleSheet, Svg, Text, View } from '@react-pdf/renderer'
import type { PhrasingContent } from 'mdast'
import { parseInline, Project, Resume } from '@/lib/resume'

const FONTS = path.join(process.cwd(), 'public', 'fonts')

Font.register({
  family: 'Raleway',
  fonts: [
    { src: path.join(FONTS, 'Raleway-Regular.otf'), fontWeight: 400 },
    { src: path.join(FONTS, 'Raleway-Bold.otf'), fontWeight: 700 },
  ],
})
Font.registerHyphenationCallback(word => [word])

const ACCENT = '#ff0000'

const styles = StyleSheet.create({
  page: {
    paddingVertical: 40,
    paddingHorizontal: 45,
    fontFamily: 'Raleway',
    // Raleway has old-style figures by default
    fontFeatureSettings: ['lnum'],
    fontSize: 9,
    lineHeight: 1.2,
  },
  bold: { fontWeight: 700 },
  link: { color: ACCENT, textDecoration: 'none' },
  columns: { flexDirection: 'row', justifyContent: 'space-between' },
  left: { width: 233 },
  right: { width: 235 },

  name: { fontSize: 16, lineHeight: 1.2, fontWeight: 700, textTransform: 'uppercase' },
  headline: { fontSize: 11, lineHeight: 1.2, marginTop: 2 },
  contact: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  icon: { width: 10, height: 10, marginRight: 6 },

  section: { marginTop: 12 },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  sectionName: { fontWeight: 700, textTransform: 'uppercase' },
  rule: { flexGrow: 1, height: 0.8, marginLeft: 8, backgroundColor: '#000000' },

  skill: { flexDirection: 'row', marginBottom: 6 },
  skillItems: { flex: 1, marginLeft: 8 },

  entry: { flexDirection: 'row', marginBottom: 9 },
  aside: { width: 76, fontSize: 8, paddingTop: 0.8 },
  body: { flex: 1 },
  entryTitle: { flexDirection: 'row', justifyContent: 'space-between' },
  side: { fontSize: 7, fontWeight: 700, paddingTop: 1.6 },
})

// Contact icons, drawn on a 24 by 24 grid
const ICONS = {
  place: 'M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  mail: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z',
  web: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.900c-.3-1.300-.8-2.400-1.400-3.600 1.800.6 3.400 1.900 4.300 3.600zM12 4c.8 1.200 1.500 2.500 1.900 4h-3.800c.4-1.500 1.100-2.800 1.900-4zM4.300 14a8 8 0 0 1 0-4h3.400a16.500 16.500 0 0 0 0 4H4.300zm.8 2H8c.3 1.300.8 2.400 1.400 3.600A8 8 0 0 1 5.100 16zM8 8H5.100a8 8 0 0 1 4.300-3.600C8.800 5.600 8.300 6.700 8 8zm4 12c-.8-1.200-1.500-2.500-1.900-4h3.800c-.4 1.500-1.100 2.800-1.900 4zm2.300-6H9.700a14.700 14.700 0 0 1 0-4h4.600a14.700 14.700 0 0 1 0 4zm.3 5.600c.6-1.200 1.100-2.300 1.400-3.600h2.900a8 8 0 0 1-4.300 3.600zm1.700-5.600a16.500 16.500 0 0 0 0-4h3.400a8 8 0 0 1 0 4h-3.400z',
}

function render(nodes: PhrasingContent[]): ReactNode {
  return nodes.map((node, i) => {
    switch (node.type) {
      case 'text': return node.value
      case 'strong': return <Text key={i} style={styles.bold}>{render(node.children)}</Text>
      // There is no italic font in the PDF
      case 'emphasis': return <Text key={i}>{render(node.children)}</Text>
      case 'link': return <Link key={i} src={node.url} style={styles.link}>{render(node.children)}</Link>
      default: throw new Error(`Unsupported Markdown in resume.yaml: ${node.type}`)
    }
  })
}

function Inline({ text }: { text: string }) {
  return <Text>{render(parseInline(text))}</Text>
}

// A link shown as its address
function Address({ href }: { href: string }) {
  return <Link src={href} style={styles.link}>{href.replace(/^(https:\/\/|mailto:)/, '')}</Link>
}

function Contact({ icon, children }: { icon: keyof typeof ICONS, children: ReactNode }) {
  return (
    <View style={styles.contact}>
      <Svg viewBox="0 0 24 24" style={styles.icon}><Path d={ICONS[icon]} fill="#000000" /></Svg>
      {children}
    </View>
  )
}

function Section({ title, more, children }: { title: string, more?: ReactNode, children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitle} minPresenceAhead={40}>
        <Text style={styles.sectionName}>{title}</Text>
        {more}
        <View style={styles.rule} />
      </View>
      {children}
    </View>
  )
}

function Entry({ aside, title, side, text }: {
  aside: string
  title: string
  side: ReactNode
  text: string
}) {
  return (
    <View style={styles.entry} wrap={false}>
      <Text style={styles.aside}>{aside}</Text>
      <View style={styles.body}>
        <View style={styles.entryTitle}>
          <Text style={styles.bold}>{title}</Text>
          <Text style={styles.side}>{side}</Text>
        </View>
        <Inline text={text} />
      </View>
    </View>
  )
}

export function ResumeDocument({ resume, projects }: { resume: Resume, projects: Project[] }) {
  const positions = (list: Resume['experience']) => list.map(({ title, org, orgLink, dates, description }) => (
    <Entry
      key={title + dates}
      aside={dates}
      title={title}
      side={orgLink ? <Link src={orgLink} style={styles.link}>{org}</Link> : org}
      text={description}
    />
  ))

  return (
    <Document title={`CV ${resume.name}`} author={resume.name} language="en">
      <Page size="A4" style={styles.page}>
        <View style={styles.columns}>
          <View style={styles.left}>
            <Text style={styles.name}>{resume.name}</Text>
            <Text style={styles.headline}>{resume.headline}</Text>
          </View>
          <View style={[styles.right, styles.columns, { alignItems: 'flex-start', paddingTop: 4 }]}>
            <Contact icon="place"><Text>{resume.location}</Text></Contact>
            <View>
              <Contact icon="mail"><Address href={`mailto:${resume.email}`} /></Contact>
              <Contact icon="web"><Address href={resume.website} /></Contact>
            </View>
          </View>
        </View>

        <View style={styles.columns}>
          <View style={styles.left}>
            <Section title="Summary"><Inline text={resume.summary} /></Section>
          </View>
          <View style={styles.right}>
            <Section title="Skills">
              {resume.skills.map(({ name, items }) => (
                <View key={name} style={styles.skill}>
                  <Text style={styles.bold}>{name}:</Text>
                  <Text style={styles.skillItems}>{items}</Text>
                </View>
              ))}
            </Section>
          </View>
        </View>

        <Section title="Experience">{positions(resume.experience)}</Section>
        <Section title="Education">{positions(resume.education)}</Section>

        <Section
          title="Projects"
          more={
            <Link src={`${resume.website}/projects`} style={[styles.link, styles.bold, { marginLeft: 3 }]}>
              (see all)
            </Link>
          }
        >
          {projects.map(({ title, link, resume }) => (
            <Entry
              key={title}
              aside={resume.stack}
              title={title}
              side={<Address href={link} />}
              text={resume.text}
            />
          ))}
        </Section>

        <Section title="Languages">
          <View style={{ marginLeft: 76 }}><Inline text={resume.languages} /></View>
        </Section>
      </Page>
    </Document>
  )
}
