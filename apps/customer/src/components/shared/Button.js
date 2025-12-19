const React = require('react');
const PropTypes = require('prop-types');
const { Button: BootstrapButton } = require('react-bootstrap');

const TabmeButton = React.forwardRef(function TabmeButton(
	{ label, icon, children, className, ...rest },
	ref
) {
	const content = typeof children !== 'undefined' ? children : label;

	return (
		<BootstrapButton ref={ref} className={className} {...rest}>
			{icon && <span className="tabme-btn__icon">{icon}</span>}
			{content}
		</BootstrapButton>
	);
});

TabmeButton.displayName = 'TabmeButton';
TabmeButton.propTypes = {
	label: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	icon: PropTypes.node,
	children: PropTypes.node,
	className: PropTypes.string
};

TabmeButton.defaultProps = {
	label: null,
	icon: null,
	children: undefined,
	className: ''
};

module.exports = TabmeButton;
module.exports.default = TabmeButton;