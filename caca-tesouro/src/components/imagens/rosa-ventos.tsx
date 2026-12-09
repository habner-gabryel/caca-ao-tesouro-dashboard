import rosaVentosImage from '../../assets/rosa-ventos.png'

export default function RosaVentos() {
    return (
        <div className="rosa-ventos-container" aria-hidden="true">
            <img src={rosaVentosImage} alt="" className="rosa-ventos-img" />
        </div>
    )
}