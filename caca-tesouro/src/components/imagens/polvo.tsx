import polvoImage from '../../assets/polvo.png'

export default function Polvo() {
    return (
        <div className="polvo-container flutuante" aria-hidden="true">
              <div className="polvo">
                <div className="polvo-corpo">
                    <img src={polvoImage} alt="" className="polvo-img" />
                </div>
            </div>
        </div>
    )
}