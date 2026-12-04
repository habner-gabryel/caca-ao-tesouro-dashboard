import rosaVentosImage from '../../assets/rosa-ventos.png'

export default function RosaVentos() {
    return (
        <div className="rosa-ventos-container flutuante" aria-hidden="true">
            <div className="rosa-ventos">
                <div className="rosa-ventos-corpo">
                    <img src={rosaVentosImage} alt="" className="rosa-ventos-img" />
                </div>
            </div>
        </div>
    )
}