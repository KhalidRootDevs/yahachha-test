'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { useFormContext } from 'react-hook-form'
import 'suneditor/dist/css/suneditor.min.css' // Import Sun Editor's CSS File
import {
  align,
  font,
  fontColor,
  fontSize,
  formatBlock,
  hiliteColor,
  horizontalRule,
  image,
  lineHeight,
  link,
  list,
  paragraphStyle,
  table,
  template,
  textStyle,
  video
} from 'suneditor/src/plugins'

const ImportSunEditor = dynamic(() => import('suneditor-react'), {
  ssr: false
})

function SunEditor({ name }: { name: string }) {
  const form = useFormContext()
  const [editorValue, setEditorValue] = useState('')
  const editorRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const subscription = form.watch(value => {
      if (value[name]) {
        setEditorValue(value[name] || '')
      }
    })

    setEditorValue(form.getValues(name) || '')

    return () => subscription.unsubscribe()
  }, [form, name])

  const handleChange = (content: string) => {
    form.setValue(name, content, { shouldValidate: true })
  }

  // Focus editor when it is the first invalid field on submit
  useEffect(() => {
    const hasError = !!form.formState.errors?.[name]
    const hasAttemptedSubmit = form.formState.submitCount > 0
    if (hasAttemptedSubmit && hasError && editorRef.current) {
      try {
        // Ensure editor is visible in viewport before focusing
        if (containerRef.current) {
          containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
        // suneditor instance exposes focus via core
        editorRef.current.core?.focus?.()
      } catch (_) {
        // no-op
      }
    }
  }, [form.formState.submitCount, form.formState.errors, name])

  return (
    <div ref={containerRef}>
      <ImportSunEditor
        {...form}
        setContents={editorValue}
        onChange={handleChange}
        onFocus={() => {
          if (containerRef.current) {
            containerRef.current.scrollIntoView({ block: 'center' })
          }
        }}
        height="300"
        lang="en"
        getSunEditorInstance={instance => (editorRef.current = instance)}
        setOptions={{
          showPathLabel: false,
          placeholder: 'Enter your text here',
          plugins: [
            align,
            font,
            fontColor,
            fontSize,
            formatBlock,
            hiliteColor,
            horizontalRule,
            lineHeight,
            list,
            paragraphStyle,
            table,
            template,
            textStyle,
            image,
            link,
            video
          ],
          buttonList: [
            ['undo', 'redo'],
            // ['removeFormat'],
            ['formatBlock'], // 👈 This enables heading tag selection
            ['fontSize'],
            ['bold', 'underline', 'italic'], //'strike', 'subscript', 'superscript'
            ['fontColor', 'hiliteColor'],
            // '/', // Line break
            ['align', 'horizontalRule', 'list', 'lineHeight'],
            ['table', 'link', 'image', 'video'],
            ['fullScreen', 'codeView']
          ]
        }}
      />
    </div>
  )
}

export default SunEditor
