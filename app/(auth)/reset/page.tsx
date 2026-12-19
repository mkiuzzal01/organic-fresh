import Container from '@/app/components/shared/Container'
import ResetForm from '@/app/components/shared/forms/ResetForm'

interface Props {
  searchParams: Promise<{ t?: string }>;
}

export default async function page({ searchParams }: Props) {
  const { t } = await searchParams;
  return (
    <Container>
      <ResetForm initialToken={t || ''} />
    </Container>
  )
}
