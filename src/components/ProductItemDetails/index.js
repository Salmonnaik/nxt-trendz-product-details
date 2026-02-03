// Write your code here
import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsPlusSquare, BsDashSquare} from 'react-icons/bs'
import SimilarProductItem from '../SimilarProductItem'

import './index.css'

const apiStatusConstants = {
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class ProductItemDetails extends Component {
  state = {
    apiStatus: apiStatusConstants.inProgress,
    productData: {},
    similarProductsData: [],
    quantity: 1,
  }

  componentDidMount() {
    this.getProductDetails()
  }

  getProductDetails = async () => {
    const jwtToken = Cookies.get('jwt_token')
    const {match} = this.props
    const {id} = match.params

    const apiUrl = `https://apis.ccbp.in/products/${id}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(apiUrl, options)
    if (response.ok) {
      const data = await response.json()
      const updatedData = {
        id: data.id,
        title: data.title,
        imageUrl: data.image_url,
        price: data.price,
        rating: data.rating,
        totalReviews: data.total_reviews,
        description: data.description,
        availability: data.availability,
        brand: data.brand,
      }

      const updatedSimilarProducts = data.similar_products.map(product => ({
        id: product.id,
        title: product.title,
        imageUrl: product.image_url,
        rating: product.rating,
        price: product.price,
      }))

      this.setState({
        productData: updatedData,
        similarProductsData: updatedSimilarProducts,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  onIncreaseQuantity = () => {
    this.setState(prev => ({quantity: prev.quantity + 1}))
  }

  onDecreaseQuantity = () => {
    this.setState(prev => ({
      quantity: prev.quantity > 1 ? prev.quantity - 1 : 1,
    }))
  }

  renderLoader = () => (
    <div data-testid="loader" className="loader-container">
      <Loader type="ThreeDots" color="#0b69ff" height={80} width={80} />
    </div>
  )

  renderFailureView = () => {
    const {history} = this.props
    return (
      <div className="product-details-error-view">
        <img
          src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-error-view-img.png"
          alt="error view"
          className="error-view-img"
        />
        <h1 className="error-heading">Product Not Found</h1>
        <button
          type="button"
          className="continue-shopping-btn"
          onClick={() => history.replace('/products')}
        >
          Continue Shopping
        </button>
      </div>
    )
  }

  renderProductDetailsView = () => {
    const {productData, similarProductsData, quantity} = this.state
    const {
      title,
      imageUrl,
      price,
      rating,
      totalReviews,
      description,
      availability,
      brand,
    } = productData

    return (
      <div className="product-details-container">
        <div className="product">
          <img src={imageUrl} alt="product" className="product-image" />

          <div className="product-details">
            <h1 className="product-title">{title}</h1>
            <p className="price">Rs {price}/-</p>

            <div className="rating-reviews">
              <div className="rating-container">
                <p className="rating">{rating}</p>
                <img
                  src="https://assets.ccbp.in/frontend/react-js/star-img.png"
                  alt="star"
                  className="star"
                />
              </div>
              <p className="reviews">{totalReviews} Reviews</p>
            </div>

            <p className="description">{description}</p>
            <p className="availability">
              <span className="label">Available:</span> {availability}
            </p>
            <p className="brand">
              <span className="label">Brand:</span> {brand}
            </p>

            <hr className="horizontal-line" />

            <div className="quantity-container">
              <button
                type="button"
                data-testid="minus"
                className="quantity-btn"
                onClick={this.onDecreaseQuantity}
              >
                <BsDashSquare />
              </button>
              <p className="quantity">{quantity}</p>
              <button
                type="button"
                data-testid="plus"
                className="quantity-btn"
                onClick={this.onIncreaseQuantity}
              >
                <BsPlusSquare />
              </button>
            </div>

            <button type="button" className="add-to-cart-btn">
              ADD TO CART
            </button>
          </div>
        </div>

        <h1 className="similar-products-heading">Similar Products</h1>
        <ul className="similar-products-list">
          {similarProductsData.map(product => (
            <SimilarProductItem key={product.id} productDetails={product} />
          ))}
        </ul>
      </div>
    )
  }

  renderProductItemDetails = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderProductDetailsView()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      case apiStatusConstants.inProgress:
        return this.renderLoader()
      default:
        return null
    }
  }

  render() {
    return <>{this.renderProductItemDetails()}</>
  }
}

export default ProductItemDetails
