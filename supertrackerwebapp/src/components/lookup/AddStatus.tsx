// Message after an add, or the error.

type Props = {
  notice: string | null
  error: string | null
}

export function AddStatus({ notice, error }: Props) {
  return (
    <>
      {notice !== null && (
        <p className="stw-lu-msg" role="status">
          {notice}
        </p>
      )}
      {error !== null && (
        <p className="stw-lu-msg is-error" role="alert">
          {error}
        </p>
      )}
    </>
  )
}