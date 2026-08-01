import TemplateClassic from './TemplateClassic'
import TemplateMinimal from './TemplateMinimal'
import TemplateModernBold from './TemplateModernBold'
import TemplateCorporate from './TemplateCorporate'

// Static renderer: switches on templateKey so React sees a fixed set of
// component types (avoids the "component created during render" lint rule).
export function TemplateRenderer({ templateKey, ...props }) {
  switch (templateKey) {
    case 'minimal': return <TemplateMinimal {...props} />
    case 'modern': return <TemplateModernBold {...props} />
    case 'corporate': return <TemplateCorporate {...props} />
    case 'classic':
    default: return <TemplateClassic {...props} />
  }
}
