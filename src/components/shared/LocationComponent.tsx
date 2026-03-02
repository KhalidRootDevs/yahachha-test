interface locationProps {
  city: string
  country?: string
  type: 'submit_proposal_primary' | 'submit_proposal_gray' | 'talent' | 'profile' | 'jobPost_details'
}

export default function LocationComponent({ city, country, type }: locationProps) {
  if (!city && !country) {
    return <></>
  } else if (type === 'submit_proposal_primary') {
    return <p className="text-primary text-xl font-bold">{`${city && `${city} , `} ${country}` || ''}</p>
  } else if (type === 'submit_proposal_gray') {
    return <p className="mt-2 text-sm text-gray-500">{`${city && `${city} , `} ${country}` || ''}</p>
  } else if (type === 'talent') {
    return <p className="text-sm text-gray-500">{`${city && `${city} , `} ${country}` || ''}</p>
  } else if (type === 'profile') {
    return <span>{`${city && `${city} , `} ${country}` || ''}</span>
  } else if (type === 'jobPost_details') {
    return <span className="text-lg font-medium">{`${city && `${city} , `} ${country}` || ''}</span>
  } else {
    return <></>
  }
}
